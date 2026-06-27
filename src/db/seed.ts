import { db } from "./index";
import * as schema from "./schema";
import ExcelJS from "exceljs";
import path from "path";

async function main() {
  console.log("🌱 Starting Database Seeding...");

  // 1. Seed Main Airports
  console.log("✈️ Seeding Airports...");
  const airportsData = [
    { name: "Francisco Bangoy International Airport (Davao)", icaoCode: "RPMD", iataCode: "DVO", region: "XI", latitude: 7.1255, longitude: 125.6460 },
    { name: "Ninoy Aquino International Airport (Manila)", icaoCode: "RPLL", iataCode: "MNL", region: "NCR", latitude: 14.5086, longitude: 121.0194 },
    { name: "Mactan-Cebu International Airport", icaoCode: "RPVM", iataCode: "CEB", region: "VII", latitude: 10.3075, longitude: 123.9794 },
    { name: "Iloilo International Airport", icaoCode: "RPVI", iataCode: "ILO", region: "VI", latitude: 10.7133, longitude: 122.5454 },
    { name: "Bohol-Panglao International Airport", icaoCode: "RPSP", iataCode: "TAG", region: "VII", latitude: 9.5564, longitude: 123.7714 },
    { name: "Laguindingan Airport (Cagayan de Oro)", icaoCode: "RPMY", iataCode: "CGY", region: "X", latitude: 8.6122, longitude: 124.4562 },
    { name: "Singapore Changi Airport", icaoCode: "WSSS", iataCode: "SIN", region: "Singapore", latitude: 1.3644, longitude: 103.9915 },
    { name: "Hamad International Airport (Doha)", icaoCode: "OTHH", iataCode: "DOH", region: "Qatar", latitude: 25.2731, longitude: 51.6081 },
    { name: "Perth Airport", icaoCode: "YPPH", iataCode: "PER", region: "Australia", latitude: -31.9385, longitude: 115.9672 },
  ];

  const seededAirports: any[] = [];
  for (const airport of airportsData) {
    const [result] = await db
      .insert(schema.airports)
      .values(airport)
      .onConflictDoUpdate({
        target: schema.airports.icaoCode,
        set: { name: airport.name, iataCode: airport.iataCode }
      })
      .returning();
    seededAirports.push(result);
  }
  console.log(`✓ Seeded ${seededAirports.length} airports.`);

  const dvoAirport = seededAirports.find(a => a.iataCode === "DVO");

  // 2. Parse and Seed Airlines from Aircraft Movement Daily Monitoring Sytem.xlsx
  console.log("🏢 Parsing and Seeding Airlines from Aircraft Movement Daily Monitoring Sytem.xlsx...");
  const formsPath = path.join(process.cwd(), "Aircraft Movement Daily Monitoring Sytem.xlsx");
  const formsWorkbook = new ExcelJS.Workbook();
  await formsWorkbook.xlsx.readFile(formsPath);

  const airlineDbSheet = formsWorkbook.getWorksheet("Airline Database");
  const seededAirlines: any[] = [];

  if (airlineDbSheet) {
    // Columns: Airline Company | Airline ID
    const airlineRows: any[] = [];
    airlineDbSheet.eachRow({ includeEmpty: false }, (row, rowNumber) => {
      if (rowNumber > 1) airlineRows.push(row);
    });

    let rowCount = 0;
    for (const row of airlineRows) {
      const nameVal = row.getCell(1).text?.trim();
      const codeVal = row.getCell(2).text?.trim();

      if (nameVal && codeVal) {
        // Determine category based on name
        let category = "Domestic";
        if (
          nameVal.toLowerCase().includes("singapore") ||
          nameVal.toLowerCase().includes("qatar") ||
          nameVal.toLowerCase().includes("scoot") ||
          nameVal.toLowerCase().includes("emirates") ||
          nameVal.toLowerCase().includes("xiamen") ||
          nameVal.toLowerCase().includes("cathay") ||
          nameVal.toLowerCase().includes("garuda") ||
          nameVal.toLowerCase().includes("citilink")
        ) {
          category = "International";
        } else if (nameVal.toLowerCase().includes("cargo")) {
          category = "Cargo";
        } else if (nameVal.toLowerCase().includes("charter") || nameVal.toLowerCase().includes("aviation") || nameVal.toLowerCase().includes("leading edge")) {
          category = "Charter";
        }

        const [airline] = await db
          .insert(schema.airlines)
          .values({
            name: nameVal,
            iataCode: codeVal,
            icaoCode: codeVal + "X", // Placeholder
            category: category,
            status: "active",
          })
          .onConflictDoUpdate({
            target: schema.airlines.iataCode,
            set: { name: nameVal, category: category }
          })
          .returning();
        seededAirlines.push(airline);
        rowCount++;
      }
    }
    console.log(`✓ Seeded ${rowCount} airlines from Excel.`);
  } else {
    console.log("⚠️ 'Airline Database' sheet not found in Excel, seeding basic fallbacks...");
    // Fallback airlines
    const fallbackAirlines = [
      { name: "Philippine Airlines", iataCode: "PR", icaoCode: "PAL", category: "Domestic / International" },
      { name: "PAL Express", iataCode: "2P", icaoCode: "GAP", category: "Domestic" },
      { name: "Cebu Pacific Air", iataCode: "5J", icaoCode: "CEB", category: "Domestic / International" },
      { name: "Cebgo", iataCode: "DG", icaoCode: "SRQ", category: "Domestic" },
      { name: "Air Asia", iataCode: "Z2", icaoCode: "APG", category: "Domestic" },
    ];
    for (const item of fallbackAirlines) {
      const [airline] = await db
        .insert(schema.airlines)
        .values(item)
        .onConflictDoUpdate({
          target: schema.airlines.iataCode,
          set: { name: item.name }
        })
        .returning();
      seededAirlines.push(airline);
    }
  }

  // 3. Seed Aircraft Types
  console.log("✈️ Seeding Aircraft Types...");
  const aircraftTypesData = [
    { typeCode: "A320", manufacturer: "Airbus", model: "A320-200", defaultMaxPax: 180, defaultMaxCargoKg: 2500 },
    { typeCode: "A321", manufacturer: "Airbus", model: "A321-200", defaultMaxPax: 220, defaultMaxCargoKg: 3000 },
    { typeCode: "A321neo", manufacturer: "Airbus", model: "A321neo", defaultMaxPax: 236, defaultMaxCargoKg: 3500 },
    { typeCode: "A330", manufacturer: "Airbus", model: "A330-300", defaultMaxPax: 309, defaultMaxCargoKg: 10000 },
    { typeCode: "B737", manufacturer: "Boeing", model: "737-800", defaultMaxPax: 189, defaultMaxCargoKg: 2800 },
    { typeCode: "B737-8 MAX", manufacturer: "Boeing", model: "737 MAX 8", defaultMaxPax: 189, defaultMaxCargoKg: 3200 },
    { typeCode: "ATR72", manufacturer: "ATR", model: "ATR 72-600", defaultMaxPax: 78, defaultMaxCargoKg: 1000 },
  ];

  const seededTypes: any[] = [];
  for (const type of aircraftTypesData) {
    const [result] = await db
      .insert(schema.aircraftTypes)
      .values(type)
      .onConflictDoUpdate({
        target: schema.aircraftTypes.typeCode,
        set: { model: type.model, defaultMaxPax: type.defaultMaxPax }
      })
      .returning();
    seededTypes.push(result);
  }
  console.log(`✓ Seeded ${seededTypes.length} aircraft types.`);

  // 4. Seed Aircraft Registries
  console.log("🛩️ Seeding Aircraft Registry...");
  const registrySheet = formsWorkbook.getWorksheet("Aircraft_Registry_Database");
  let aircraftCount = 0;

  if (registrySheet && seededAirlines.length > 0 && seededTypes.length > 0) {
    const registryRows: any[] = [];
    registrySheet.eachRow({ includeEmpty: false }, (row, rowNumber) => {
      if (rowNumber > 1) registryRows.push(row);
    });

    for (const row of registryRows) {
      const registryVal = row.getCell(1).text?.trim();
      const typeCodeVal = row.getCell(2).text?.trim() || "A320";

      if (registryVal && typeCodeVal) {
        // Find match type
        let aType = seededTypes.find(t => t.typeCode.toLowerCase() === typeCodeVal.toLowerCase());
        if (!aType) {
          // Create dummy type code
          const [newType] = await db
            .insert(schema.aircraftTypes)
            .values({
              typeCode: typeCodeVal,
              manufacturer: registryVal.startsWith("9V") ? "Singapore Built" : "Philippine Registered",
              model: typeCodeVal,
              defaultMaxPax: 180,
              defaultMaxCargoKg: 2000
            })
            .returning();
          seededTypes.push(newType);
          aType = newType;
        }

        // Determine airline based on registry prefix or name
        // e.g. 9V-S* is SQ or TR, RP-C* is PR, 5J or Z2
        let airlineId = seededAirlines[0].id; // Default
        if (registryVal.startsWith("9V")) {
          const sq = seededAirlines.find(a => a.iataCode === "SQ" || a.iataCode === "TR");
          if (sq) airlineId = sq.id;
        } else {
          // Assign to PR as default for RP-C
          const pr = seededAirlines.find(a => a.iataCode === "PR" || a.iataCode === "2P");
          if (pr) airlineId = pr.id;
        }

        await db
          .insert(schema.aircraft)
          .values({
            registryNumber: registryVal,
            aircraftTypeId: aType.id,
            airlineId: airlineId,
            maxPaxCapacity: aType.defaultMaxPax,
            maxCargoKg: aType.defaultMaxCargoKg,
            status: "active"
          })
          .onConflictDoNothing();
        aircraftCount++;
      }
    }
    console.log(`✓ Seeded ${aircraftCount} aircraft registries.`);
  } else {
    console.log("⚠️ 'Aircraft_Registry_Database' sheet not found in Excel, skipping.");
  }

  // 5. Seed Support Info (Bays, Gates, Pilots) from Support_Sheet
  console.log("👤 Seeding Pilots and Support Data from Support_Sheet...");
  const supportSheet = formsWorkbook.getWorksheet("Support_Sheet");

  if (supportSheet && seededAirlines.length > 0) {
    let pilotCount = 0;
    const supportRows: any[] = [];
    supportSheet.eachRow({ includeEmpty: false }, (row, rowNumber) => {
      if (rowNumber > 1) supportRows.push(row);
    });

    let index = 2; // Keep track of relative row number for licenses
    for (const row of supportRows) {
      // Pilot is in Column 4 (D)
      const pilotName = row.getCell(4).text?.trim();
      if (pilotName && pilotName !== "Pilot") {
        // Distribute pilots randomly among our main domestic airlines for realism
        const randomAirline = seededAirlines[Math.floor(Math.random() * Math.min(seededAirlines.length, 5))];
        const licenseNo = `CAAP-PL-${10000 + index}`;

        await db
          .insert(schema.pilots)
          .values({
            fullName: pilotName,
            licenseNumber: licenseNo,
            licenseType: "ATP",
            licenseExpiry: "2028-12-31",
            airlineId: randomAirline.id,
            contactNumber: `+63 917 555 ${1000 + index}`,
            status: "active"
          })
          .onConflictDoNothing();
        pilotCount++;
      }
      index++;
    }
    console.log(`✓ Seeded ${pilotCount} pilots.`);
  } else {
    console.log("⚠️ 'Support_Sheet' not found, seeding default pilots...");
    // Fallback pilots
    const fallbackPilots = ["DE LEON", "ADECER", "LAHER", "CUNANAN"];
    for (const name of fallbackPilots) {
      await db
        .insert(schema.pilots)
        .values({
          fullName: name,
          licenseNumber: `CAAP-PL-${Math.floor(Math.random() * 90000) + 10000}`,
          licenseType: "ATP",
          licenseExpiry: "2028-12-31",
          airlineId: seededAirlines[0].id,
          status: "active"
        })
        .onConflictDoNothing();
    }
  }

  // 6. Create Default Admin User
  console.log("👤 Creating default administrator and operators...");
  const adminEmail = "admin@caap.gov.ph";
  const operatorEmail = "operator@caap.gov.ph";

  // Create a placeholder UUIDs for mock auth
  const mockAdminId = "00000000-0000-0000-0000-000000000001";
  const mockOperatorId = "00000000-0000-0000-0000-000000000002";

  await db
    .insert(schema.users)
    .values([
      {
        id: mockAdminId,
        username: "admin",
        fullName: "CAAP System Administrator",
        email: adminEmail,
        role: "admin",
        airportId: dvoAirport?.id,
        isActive: true
      },
      {
        id: mockOperatorId,
        username: "operator",
        fullName: "DVO Operations Duty Officer",
        email: operatorEmail,
        role: "operator",
        airportId: dvoAirport?.id,
        isActive: true
      }
    ])
    .onConflictDoNothing();
  console.log("✓ Created CAAP default users.");

  console.log("🎉 Database Seeding Complete!");
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("❌ Seeding failed:", err);
    process.exit(1);
  });
