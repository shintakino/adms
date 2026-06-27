import { pgTable, uuid, text, integer, boolean, doublePrecision, timestamp, date, time } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// 1. Airports Table
export const airports = pgTable("airports", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  icaoCode: text("icao_code").notNull().unique(),
  iataCode: text("iata_code").notNull().unique(),
  latitude: doublePrecision("latitude"),
  longitude: doublePrecision("longitude"),
  region: text("region"),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// 2. Airlines Table
export const airlines = pgTable("airlines", {
  id: uuid("id").primaryKey().defaultRandom(),
  icaoCode: text("icao_code"),
  iataCode: text("iata_code").notNull().unique(),
  name: text("name").notNull(),
  country: text("country"),
  category: text("category"), // Domestic, International, Cargo, Charter
  contactEmail: text("contact_email"),
  contactPhone: text("contact_phone"),
  address: text("address"),
  logoUrl: text("logo_url"),
  status: text("status").default("active"),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// 3. Aircraft Types Table
export const aircraftTypes = pgTable("aircraft_types", {
  id: uuid("id").primaryKey().defaultRandom(),
  typeCode: text("type_code").notNull().unique(), // e.g. A320, B737
  manufacturer: text("manufacturer"),
  model: text("model"),
  defaultMaxPax: integer("default_max_pax"),
  defaultMaxCargoKg: doublePrecision("default_max_cargo_kg"),
});

// 4. Aircraft Fleet Table
export const aircraft = pgTable("aircraft", {
  id: uuid("id").primaryKey().defaultRandom(),
  registryNumber: text("registry_number").notNull().unique(), // e.g. 9V-SLL
  aircraftTypeId: uuid("aircraft_type_id").references(() => aircraftTypes.id),
  airlineId: uuid("airline_id").references(() => airlines.id),
  maxPaxCapacity: integer("max_pax_capacity"),
  maxCargoKg: doublePrecision("max_cargo_kg"),
  yearOfManufacture: integer("year_of_manufacture"),
  status: text("status").default("active"), // active, grounded, retired
  lastMaintenanceDate: date("last_maintenance_date"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// 5. Pilots Table
export const pilots = pgTable("pilots", {
  id: uuid("id").primaryKey().defaultRandom(),
  fullName: text("full_name").notNull(),
  licenseNumber: text("license_number").notNull().unique(),
  licenseType: text("license_type"), // ATP, CPL, PPL
  licenseExpiry: date("license_expiry"),
  airlineId: uuid("airline_id").references(() => airlines.id),
  contactNumber: text("contact_number"),
  status: text("status").default("active"), // active, inactive, suspended
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// 6. Crew Members Table
export const crewMembers = pgTable("crew_members", {
  id: uuid("id").primaryKey().defaultRandom(),
  fullName: text("full_name").notNull(),
  role: text("role").notNull(), // Flight Attendant, Cabin Crew Lead, Purser, Flight Engineer, Loadmaster
  badgeNumber: text("badge_number").notNull().unique(),
  airlineId: uuid("airline_id").references(() => airlines.id),
  baseAirportId: uuid("base_airport_id").references(() => airports.id),
  contactNumber: text("contact_number"),
  status: text("status").default("active"), // active, inactive
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// 7. Users Table (Maps to Supabase Auth UUID)
export const users = pgTable("users", {
  id: uuid("id").primaryKey(), // Supabase Auth UID
  username: text("username"),
  fullName: text("full_name"),
  email: text("email").notNull().unique(),
  role: text("role").default("operator").notNull(), // admin, operator, manager, ats, regional, central
  airportId: uuid("airport_id").references(() => airports.id),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// 8. Movements Table
export const movements = pgTable("movements", {
  id: uuid("id").primaryKey().defaultRandom(),
  movementDate: date("movement_date").notNull(),
  airportId: uuid("airport_id").references(() => airports.id).notNull(),
  flightNoArrival: text("flight_no_arrival"),
  flightNoDeparture: text("flight_no_departure"),
  origin: text("origin").notNull(),
  destination: text("destination").notNull(),
  aircraftTypeId: uuid("aircraft_type_id").references(() => aircraftTypes.id).notNull(),
  aircraftId: uuid("aircraft_id").references(() => aircraft.id),
  pilotId: uuid("pilot_id").references(() => pilots.id),
  bayNo: integer("bay_no"),
  gateNo: integer("gate_no"),
  pbbOperator: text("pbb_operator"),
  landingTime: text("landing_time"),      // Stored as HH:MM text for simplicity and layout match
  takeoffTime: text("takeoff_time"),      // HH:MM
  pbbParkingIn: text("pbb_parking_in"),    // HH:MM
  pbbParkingOut: text("pbb_parking_out"),  // HH:MM
  pbbTackingIn: text("pbb_tacking_in"),    // HH:MM
  pbbTackingOut: text("pbb_tacking_out"),  // HH:MM
  paxInAdult: integer("pax_in_adult").default(0).notNull(),
  paxInInfant: integer("pax_in_infant").default(0).notNull(),
  paxOutAdult: integer("pax_out_adult").default(0).notNull(),
  paxOutInfant: integer("pax_out_infant").default(0).notNull(),
  cargoIn: doublePrecision("cargo_in").default(0.0).notNull(),
  cargoOut: doublePrecision("cargo_out").default(0.0).notNull(),
  natureIn: text("nature_in"),   // R, I, C, F, CH, D, S, etc.
  natureOut: text("nature_out"), // R, I, C, F, CH, D, S, etc.
  airlineId: uuid("airline_id").references(() => airlines.id),
  loggedBy: uuid("logged_by").references(() => users.id),
  shift: text("shift"), // AM, PM, Night
  status: text("status").default("active"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// 9. Movement Classifications Table ( Tallying 11 natures per movement )
export const movementClassifications = pgTable("movement_classifications", {
  id: uuid("id").primaryKey().defaultRandom(),
  movementId: uuid("movement_id").references(() => movements.id, { onDelete: "cascade" }).notNull(),
  classificationType: text("classification_type").notNull(), // REGULAR, SWEEPER, CARGO, FERRY, CHARTER, DIVERTED, SPECIAL, TECH PROB, TECH FLYT, REC FLYT, REP FLYT
  isArrival: boolean("is_arrival").default(false).notNull(),
  isDeparture: boolean("is_departure").default(false).notNull(),
});

// 10. Movement Crew Table
export const movementCrew = pgTable("movement_crew", {
  id: uuid("id").primaryKey().defaultRandom(),
  movementId: uuid("movement_id").references(() => movements.id, { onDelete: "cascade" }).notNull(),
  crewMemberId: uuid("crew_member_id").references(() => crewMembers.id, { onDelete: "cascade" }).notNull(),
  assignedRole: text("assigned_role"), // e.g., Cabin Crew Lead, FA
});

// 11. Notifications Table
export const notifications = pgTable("notifications", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").references(() => users.id),
  type: text("type").notNull(), // diverted, tech_prob, weather, report_due, export_ready, registration
  title: text("title").notNull(),
  message: text("message").notNull(),
  severity: text("severity").default("info").notNull(), // info, warning, success, error
  isRead: boolean("is_read").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Relational Mappings (relations api for drizzle)
export const airportRelations = relations(airports, ({ many }) => ({
  movements: many(movements),
  crewMembers: many(crewMembers),
  users: many(users),
}));

export const airlineRelations = relations(airlines, ({ many }) => ({
  movements: many(movements),
  pilots: many(pilots),
  crewMembers: many(crewMembers),
  aircraft: many(aircraft),
}));

export const aircraftRelations = relations(aircraft, ({ one, many }) => ({
  airline: one(airlines, { fields: [aircraft.airlineId], references: [airlines.id] }),
  type: one(aircraftTypes, { fields: [aircraft.aircraftTypeId], references: [aircraftTypes.id] }),
  movements: many(movements),
}));

export const pilotRelations = relations(pilots, ({ one, many }) => ({
  airline: one(airlines, { fields: [pilots.airlineId], references: [airlines.id] }),
  movements: many(movements),
}));

export const crewRelations = relations(crewMembers, ({ one, many }) => ({
  airline: one(airlines, { fields: [crewMembers.airlineId], references: [airlines.id] }),
  baseAirport: one(airports, { fields: [crewMembers.baseAirportId], references: [airports.id] }),
  movements: many(movementCrew),
}));

export const movementRelations = relations(movements, ({ one, many }) => ({
  airport: one(airports, { fields: [movements.airportId], references: [airports.id] }),
  aircraftType: one(aircraftTypes, { fields: [movements.aircraftTypeId], references: [aircraftTypes.id] }),
  aircraft: one(aircraft, { fields: [movements.aircraftId], references: [aircraft.id] }),
  pilot: one(pilots, { fields: [movements.pilotId], references: [pilots.id] }),
  airline: one(airlines, { fields: [movements.airlineId], references: [airlines.id] }),
  loggedByUser: one(users, { fields: [movements.loggedBy], references: [users.id] }),
  classifications: many(movementClassifications),
  crewAssignments: many(movementCrew),
}));

export const movementClassificationRelations = relations(movementClassifications, ({ one }) => ({
  movement: one(movements, { fields: [movementClassifications.movementId], references: [movements.id] }),
}));

export const movementCrewRelations = relations(movementCrew, ({ one }) => ({
  movement: one(movements, { fields: [movementCrew.movementId], references: [movements.id] }),
  crewMember: one(crewMembers, { fields: [movementCrew.crewMemberId], references: [crewMembers.id] }),
}));

export const notificationRelations = relations(notifications, ({ one }) => ({
  user: one(users, { fields: [notifications.userId], references: [users.id] }),
}));
