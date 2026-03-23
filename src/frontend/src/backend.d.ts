import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Form {
    coldRoom: FridgeItem;
    staffName: string;
    meatFridge: FridgeItem;
    freezer: FridgeItem;
    sauceFridge: FridgeItem;
    timestamp: Time;
    mezeFridge: FridgeItem;
    pizzaFridge: FridgeItem;
    fryer1: boolean;
    probeThermometer: boolean;
    backOfGrillFridge: FridgeItem;
    handWash: boolean;
    pestControl: boolean;
    fridge1: boolean;
    attire: boolean;
    foodPrep: boolean;
    hotWater: boolean;
}
export interface FridgeItem {
    checked: boolean;
    temperature: bigint;
}
export type Time = bigint;
export interface Record_ {
    basmatiRice: bigint;
    lentilSoup: bigint;
    staffName: string;
    halepSauce: bigint;
    soupOfTheDay: bigint;
    timestamp: Time;
    bulgur: bigint;
}
export interface backendInterface {
    getClosingChecklists(startTime: Time, endTime: Time): Promise<Array<Form>>;
    getHotHoldingRecords(startTime: Time, endTime: Time): Promise<Array<Record_>>;
    getOpeningChecklists(startTime: Time, endTime: Time): Promise<Array<Form>>;
    getReport(startTime: Time, endTime: Time): Promise<{
        closingChecklists: Array<Form>;
        hotHoldingRecords: Array<Record_>;
        openingChecklists: Array<Form>;
    }>;
    submitClosingChecklist(staffName: string, fridge1: boolean, fryer1: boolean, attire: boolean, foodPrep: boolean, pestControl: boolean, handWash: boolean, hotWater: boolean, probeThermometer: boolean, coldRoom: boolean, coldRoomTemp: bigint, freezer: boolean, freezerTemp: bigint, sauceFridge: boolean, sauceFridgeTemp: bigint, pizzaFridge: boolean, pizzaFridgeTemp: bigint, backOfGrillFridge: boolean, backOfGrillFridgeTemp: bigint, meatFridge: boolean, meatFridgeTemp: bigint, mezeFridge: boolean, mezeFridgeTemp: bigint): Promise<{
        id: bigint;
        timestamp: Time;
    }>;
    submitHotHoldingRecord(staffName: string, lentilSoup: bigint, soupOfTheDay: bigint, halepSauce: bigint, basmatiRice: bigint, bulgur: bigint): Promise<{
        id: bigint;
        timestamp: Time;
    }>;
    submitOpeningChecklist(staffName: string, fridge1: boolean, fryer1: boolean, attire: boolean, foodPrep: boolean, pestControl: boolean, handWash: boolean, hotWater: boolean, probeThermometer: boolean, coldRoom: boolean, coldRoomTemp: bigint, freezer: boolean, freezerTemp: bigint, sauceFridge: boolean, sauceFridgeTemp: bigint, pizzaFridge: boolean, pizzaFridgeTemp: bigint, backOfGrillFridge: boolean, backOfGrillFridgeTemp: bigint, meatFridge: boolean, meatFridgeTemp: bigint, mezeFridge: boolean, mezeFridgeTemp: bigint): Promise<{
        id: bigint;
        timestamp: Time;
    }>;
}
