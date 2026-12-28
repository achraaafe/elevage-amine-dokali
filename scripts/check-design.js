#!/usr/bin/env node

import { readFileSync, readdirSync, statSync } from 'fs';
import { join, relative } from 'path';

const SRC_DIR = join(process.cwd(), 'src/pages');

// Check only src/pages directory for SARDI CLEAN compliance
// src/ui components use inline styles with CSS variables (correct approach)
// src/components are legacy components (not used in redesigned pages)

// Patterns to detect (raw colors)
const COLOR_PATTERNS = [
  /bg-white/g,
  /bg-gray-\d+/g,
  /text-gray-\d+/g,
  /text-black/g,
  /#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})\b/g,
  /border-gray-\d+/g,
  /shadow-\w+/g,
  /rounded-lg/g,
  /bg-\w+-\d+/g, // catch other bg-color classes
  /text-\w+-\d+/g, // catch other text-color classes
];

const EXCLUDED_FILES = [
  'node_modules',
  '.git',
  'dist',
  'build',
];

function isAllowedPath(filePath) {
  const relativePath = relative(process.cwd(), filePath);
  // Exclude old components directory
  if (relativePath.startsWith('src/components')) return false;
  // Exclude new ui directory (uses inline styles with CSS variables)
  if (relativePath.startsWith('src/ui')) return false;
  // Exclude token definition file
  if (relativePath === 'src/styles/tokens.css') return false;
  // Check src/pages and other directories
  return relativePath.startsWith('src');
}

function checkFile(filePath) {
  // Only check files in src/ui/ directory
  if (!isAllowedPath(filePath)) return [];
  
  const content = readFileSync(filePath, 'utf-8');
  const issues = [];

  COLOR_PATTERNS.forEach(pattern => {
    const matches = content.match(pattern);
    if (matches) {
      issues.push({
        pattern: pattern.source,
        count: matches.length,
      });
    }
  });

  return issues;
}

function scanDirectory(dir) {
  const files = readdirSync(dir);
  let allIssues = [];

  for (const file of files) {
    const filePath = join(dir, file);
    const stat = statSync(filePath);

    if (EXCLUDED_FILES.includes(file)) continue;

    if (stat.isDirectory()) {
      allIssues = [...allIssues, ...scanDirectory(filePath)];
    } else if (file.endsWith('.tsx') || file.endsWith('.ts') || file.endsWith('.jsx') || file.endsWith('.js') || file.endsWith('.css')) {
      const issues = checkFile(filePath);
      if (issues.length > 0) {
        allIssues.push({
          file: relative(process.cwd(), filePath),
          issues,
        });
      }
    }
  }

  return allIssues;
}

function main() {
  console.log('🔍 Checking for hardcoded colors and old styles...\n');
  
  const allIssues = scanDirectory(SRC_DIR);

  if (allIssues.length === 0) {
    console.log('✅ No hardcoded colors or old styles found!');
    process.exit(0);
  } else {
    console.log('❌ Found hardcoded colors or old styles:\n');
    allIssues.forEach(({ file, issues }) => {
      console.log(`📄 ${file}`);
      issues.forEach(({ pattern, count }) => {
        console.log(`   - ${pattern}: ${count} occurrence(s)`);
      });
      console.log('');
    });
    console.log('Please replace these with DAR SARDI tokens from src/styles/tokens.css');
    process.exit(1);
  }
}

main();
