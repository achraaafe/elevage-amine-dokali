Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
let electron = require("electron");
// src/preload/preload.ts
var api = {
	getDashboardStats: () => electron.ipcRenderer.invoke("dashboard:getStats"),
	getAnimals: (filter) => electron.ipcRenderer.invoke("animals:getAll", filter),
	getAnimalById: (id) => electron.ipcRenderer.invoke("animals:getById", id),
	createAnimal: (data) => electron.ipcRenderer.invoke("animals:create", data),
	updateAnimal: (id, data) => electron.ipcRenderer.invoke("animals:update", id, data),
	deleteAnimal: (id) => electron.ipcRenderer.invoke("animals:delete", id),
	recordWeight: (data) => electron.ipcRenderer.invoke("weights:record"),
	getWeights: (animalId) => animalId ? electron.ipcRenderer.invoke("weights:getByAnimal", animalId) : electron.ipcRenderer.invoke("weights:getAll"),
	getBreedings: () => electron.ipcRenderer.invoke("breeding:getAll"),
	createBreeding: (data) => electron.ipcRenderer.invoke("breeding:create", data),
	getGestations: () => electron.ipcRenderer.invoke("gestations:getAll"),
	createGestation: (data) => electron.ipcRenderer.invoke("gestations:create", data),
	getBirths: () => electron.ipcRenderer.invoke("births:getAll"),
	createBirth: (data) => electron.ipcRenderer.invoke("births:create", data),
	getTreatments: (animalId) => electron.ipcRenderer.invoke("health:getTreatments", animalId),
	createTreatment: (data) => electron.ipcRenderer.invoke("health:createTreatment", data),
	getCampaigns: () => electron.ipcRenderer.invoke("health:getCampaigns"),
	createCampaign: (data) => electron.ipcRenderer.invoke("health:createCampaign", data),
	getFeedInventory: () => electron.ipcRenderer.invoke("feed:getAll"),
	createFeedItem: (data) => electron.ipcRenderer.invoke("feed:create", data),
	updateFeedInventory: (id, data) => electron.ipcRenderer.invoke("feed:update", id, data),
	deleteFeedItem: (id) => electron.ipcRenderer.invoke("feed:delete", id),
	getTransactions: (filter) => electron.ipcRenderer.invoke("finance:getTransactions", filter),
	createTransaction: (data) => electron.ipcRenderer.invoke("finance:createTransaction", data),
	getFarmSettings: () => electron.ipcRenderer.invoke("settings:get"),
	updateFarmSettings: (data) => electron.ipcRenderer.invoke("settings:update", data),
	createDatabaseBackup: () => electron.ipcRenderer.invoke("backup:create")
};
electron.contextBridge.exposeInMainWorld("api", api);
exports.api = api;
