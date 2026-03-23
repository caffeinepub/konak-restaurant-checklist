import Time "mo:core/Time";
import Int "mo:core/Int";
import Order "mo:core/Order";
import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Map "mo:core/Map";
import Runtime "mo:core/Runtime";


// Using with-clause for migration

actor {
  module Checklist {
    type FridgeItem = {
      checked : Bool;
      temperature : Int;
    };

    public type Form = {
      staffName : Text;
      timestamp : Time.Time;
      fridge1 : Bool;
      fryer1 : Bool;
      attire : Bool;
      foodPrep : Bool;
      pestControl : Bool;
      handWash : Bool;
      hotWater : Bool;
      probeThermometer : Bool;
      coldRoom : FridgeItem;
      freezer : FridgeItem;
      sauceFridge : FridgeItem;
      pizzaFridge : FridgeItem;
      backOfGrillFridge : FridgeItem;
      meatFridge : FridgeItem;
      mezeFridge : FridgeItem;
    };

    public func compareByTimestamp(a : Form, b : Form) : Order.Order {
      Int.compare(b.timestamp, a.timestamp);
    };
  };

  module HotHoldingRecord {
    public type Record = {
      staffName : Text;
      timestamp : Time.Time;
      lentilSoup : Nat;
      soupOfTheDay : Nat;
      halepSauce : Nat;
      basmatiRice : Nat;
      bulgur : Nat;
    };

    public func compareByTimestamp(a : Record, b : Record) : Order.Order {
      Int.compare(b.timestamp, a.timestamp);
    };
  };

  var nextId = 0;
  let openingChecklists = Map.empty<Nat, Checklist.Form>();
  let closingChecklists = Map.empty<Nat, Checklist.Form>();
  let hotHoldingRecords = Map.empty<Nat, HotHoldingRecord.Record>();

  func getChecklistsInRange(startTime : Time.Time, endTime : Time.Time, checklists : Map.Map<Nat, Checklist.Form>) : [Checklist.Form] {
    checklists.values().toArray().filter(
      func(checklist) {
        checklist.timestamp >= startTime and checklist.timestamp <= endTime
      }
    ).sort(Checklist.compareByTimestamp);
  };

  func getHotHoldingRecordsInRange(startTime : Time.Time, endTime : Time.Time) : [HotHoldingRecord.Record] {
    hotHoldingRecords.values().toArray().filter(
      func(record) {
        record.timestamp >= startTime and record.timestamp <= endTime
      }
    ).sort(HotHoldingRecord.compareByTimestamp);
  };

  public shared ({ caller }) func submitOpeningChecklist(
    staffName : Text,
    fridge1 : Bool,
    fryer1 : Bool,
    attire : Bool,
    foodPrep : Bool,
    pestControl : Bool,
    handWash : Bool,
    hotWater : Bool,
    probeThermometer : Bool,
    coldRoom : Bool,
    coldRoomTemp : Int,
    freezer : Bool,
    freezerTemp : Int,
    sauceFridge : Bool,
    sauceFridgeTemp : Int,
    pizzaFridge : Bool,
    pizzaFridgeTemp : Int,
    backOfGrillFridge : Bool,
    backOfGrillFridgeTemp : Int,
    meatFridge : Bool,
    meatFridgeTemp : Int,
    mezeFridge : Bool,
    mezeFridgeTemp : Int,
  ) : async {
    id : Nat;
    timestamp : Time.Time;
  } {
    let timestamp = Time.now();
    let checklist : Checklist.Form = {
      staffName;
      timestamp;
      fridge1;
      fryer1;
      attire;
      foodPrep;
      pestControl;
      handWash;
      hotWater;
      probeThermometer;
      coldRoom = { checked = coldRoom; temperature = coldRoomTemp };
      freezer = { checked = freezer; temperature = freezerTemp };
      sauceFridge = { checked = sauceFridge; temperature = sauceFridgeTemp };
      pizzaFridge = { checked = pizzaFridge; temperature = pizzaFridgeTemp };
      backOfGrillFridge = { checked = backOfGrillFridge; temperature = backOfGrillFridgeTemp };
      meatFridge = { checked = meatFridge; temperature = meatFridgeTemp };
      mezeFridge = { checked = mezeFridge; temperature = mezeFridgeTemp };
    };

    openingChecklists.add(nextId, checklist);
    let response = { id = nextId; timestamp };
    nextId += 1;
    response;
  };

  public shared ({ caller }) func submitClosingChecklist(
    staffName : Text,
    fridge1 : Bool,
    fryer1 : Bool,
    attire : Bool,
    foodPrep : Bool,
    pestControl : Bool,
    handWash : Bool,
    hotWater : Bool,
    probeThermometer : Bool,
    coldRoom : Bool,
    coldRoomTemp : Int,
    freezer : Bool,
    freezerTemp : Int,
    sauceFridge : Bool,
    sauceFridgeTemp : Int,
    pizzaFridge : Bool,
    pizzaFridgeTemp : Int,
    backOfGrillFridge : Bool,
    backOfGrillFridgeTemp : Int,
    meatFridge : Bool,
    meatFridgeTemp : Int,
    mezeFridge : Bool,
    mezeFridgeTemp : Int,
  ) : async {
    id : Nat;
    timestamp : Time.Time;
  } {
    let timestamp = Time.now();
    let checklist : Checklist.Form = {
      staffName;
      timestamp;
      fridge1;
      fryer1;
      attire;
      foodPrep;
      pestControl;
      handWash;
      hotWater;
      probeThermometer;
      coldRoom = { checked = coldRoom; temperature = coldRoomTemp };
      freezer = { checked = freezer; temperature = freezerTemp };
      sauceFridge = { checked = sauceFridge; temperature = sauceFridgeTemp };
      pizzaFridge = { checked = pizzaFridge; temperature = pizzaFridgeTemp };
      backOfGrillFridge = { checked = backOfGrillFridge; temperature = backOfGrillFridgeTemp };
      meatFridge = { checked = meatFridge; temperature = meatFridgeTemp };
      mezeFridge = { checked = mezeFridge; temperature = mezeFridgeTemp };
    };

    closingChecklists.add(nextId, checklist);
    let response = { id = nextId; timestamp };
    nextId += 1;
    response;
  };

  public shared ({ caller }) func submitHotHoldingRecord(
    staffName : Text,
    lentilSoup : Nat,
    soupOfTheDay : Nat,
    halepSauce : Nat,
    basmatiRice : Nat,
    bulgur : Nat,
  ) : async {
    id : Nat;
    timestamp : Time.Time;
  } {
    if (lentilSoup < 60 or lentilSoup > 75) { Runtime.trap("Invalid temperature for lentilSoup") };
    if (soupOfTheDay < 60 or soupOfTheDay > 75) { Runtime.trap("Invalid temperature for soupOfTheDay") };
    if (halepSauce < 60 or halepSauce > 75) { Runtime.trap("Invalid temperature for halepSauce") };
    if (basmatiRice < 60 or basmatiRice > 75) { Runtime.trap("Invalid temperature for basmatiRice") };
    if (bulgur < 60 or bulgur > 75) { Runtime.trap("Invalid temperature for bulgur") };

    let timestamp = Time.now();
    let record : HotHoldingRecord.Record = {
      staffName;
      timestamp;
      lentilSoup;
      soupOfTheDay;
      halepSauce;
      basmatiRice;
      bulgur;
    };

    hotHoldingRecords.add(nextId, record);
    let response = { id = nextId; timestamp };
    nextId += 1;
    response;
  };

  public query ({ caller }) func getOpeningChecklists(startTime : Time.Time, endTime : Time.Time) : async [Checklist.Form] {
    getChecklistsInRange(startTime, endTime, openingChecklists);
  };

  public query ({ caller }) func getClosingChecklists(startTime : Time.Time, endTime : Time.Time) : async [Checklist.Form] {
    getChecklistsInRange(startTime, endTime, closingChecklists);
  };

  public query ({ caller }) func getHotHoldingRecords(startTime : Time.Time, endTime : Time.Time) : async [HotHoldingRecord.Record] {
    getHotHoldingRecordsInRange(startTime, endTime);
  };

  public query ({ caller }) func getReport(startTime : Time.Time, endTime : Time.Time) : async {
    openingChecklists : [Checklist.Form];
    closingChecklists : [Checklist.Form];
    hotHoldingRecords : [HotHoldingRecord.Record];
  } {
    {
      openingChecklists = getChecklistsInRange(startTime, endTime, openingChecklists);
      closingChecklists = getChecklistsInRange(startTime, endTime, closingChecklists);
      hotHoldingRecords = getHotHoldingRecordsInRange(startTime, endTime);
    };
  };
};
