// Data Service with fallback to LocalStorage for complete offline functionality
export interface Airport {
  id: string;
  name: string;
  icaoCode: string;
  iataCode: string;
  region: string;
  latitude: number;
  longitude: number;
}

export interface Airline {
  id: string;
  name: string;
  iataCode: string;
  icaoCode: string;
  category: string;
  contactEmail?: string;
  contactPhone?: string;
  address?: string;
  logoUrl?: string;
  country?: string;
  status: string;
}

export interface AircraftType {
  id: string;
  typeCode: string;
  manufacturer: string;
  model: string;
  defaultMaxPax: number;
  defaultMaxCargoKg: number;
}

export interface Aircraft {
  id: string;
  registryNumber: string;
  aircraftTypeId: string;
  airlineId: string;
  maxPaxCapacity: number;
  maxCargoKg: number;
  yearOfManufacture: number;
  status: string;
}

export interface Pilot {
  id: string;
  fullName: string;
  licenseNumber: string;
  licenseType: string;
  licenseExpiry: string;
  airlineId: string;
  contactNumber?: string;
  notes?: string;
  status: string;
}

export interface CrewMember {
  id: string;
  fullName: string;
  role: string;
  badgeNumber: string;
  airlineId: string;
  baseAirportId: string;
  status: string;
}

export interface Movement {
  id: string;
  movementDate: string;
  airportId: string;
  flightNoArrival: string;
  flightNoDeparture: string;
  origin: string;
  destination: string;
  aircraftTypeId: string;
  aircraftId: string;
  pilotId: string;
  bayNo: number;
  gateNo: number;
  pbbOperator: string;
  landingTime: string;
  takeoffTime: string;
  pbbParkingIn: string;
  pbbParkingOut: string;
  pbbTackingIn: string;
  pbbTackingOut: string;
  paxInAdult: number;
  paxInInfant: number;
  paxOutAdult: number;
  paxOutInfant: number;
  cargoIn: number;
  cargoOut: number;
  natureIn: string; // R, I, C, F, CH, D, S, etc.
  natureOut: string;
  airlineId: string;
  shift: string;
  status: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  severity: 'info' | 'warning' | 'success' | 'error';
  isRead: boolean;
  createdAt: string;
}

// 27 Airlines Pre-loaded from Excel
const DEFAULT_AIRLINES: Airline[] = [
  { id: "al-1", name: "PHILIPPINE AIRLINES", iataCode: "PR", icaoCode: "PAL", category: "Domestic / International", status: "active", contactEmail: "ops@pal.com.ph" },
  { id: "al-2", name: "PAL EXPRESS", iataCode: "2P", icaoCode: "GAP", category: "Domestic", status: "active" },
  { id: "al-3", name: "CEBU PACIFIC AIR", iataCode: "5J", icaoCode: "CEB", category: "Domestic / International", status: "active" },
  { id: "al-4", name: "CEBGO", iataCode: "DG", icaoCode: "SRQ", category: "Domestic", status: "active" },
  { id: "al-5", name: "AIR ASIA", iataCode: "Z2", icaoCode: "APG", category: "Domestic", status: "active" },
  { id: "al-6", name: "SCOOT TIGER AIR", iataCode: "TR", icaoCode: "TGW", category: "International", status: "active" },
  { id: "al-7", name: "ROYAL AIR", iataCode: "RW", icaoCode: "RYL", category: "Domestic", status: "active" },
  { id: "al-8", name: "MAGNUM SKY JET", iataCode: "M8", icaoCode: "MSJ", category: "Domestic", status: "active" },
  { id: "al-9", name: "PT CITILINK INDONESIA", iataCode: "QG", icaoCode: "CTV", category: "International", status: "active" },
  { id: "al-10", name: "AIR SWIFT", iataCode: "T6", icaoCode: "ASW", category: "Domestic", status: "active" },
  { id: "al-11", name: "SILKAIR", iataCode: "MI", icaoCode: "SLK", category: "International", status: "active" },
  { id: "al-12", name: "XIAMEN AIR", iataCode: "MF", icaoCode: "CXA", category: "International", status: "active" },
  { id: "al-13", name: "CATHAY PACIFIC", iataCode: "KA", icaoCode: "HDA", category: "International", status: "active" },
  { id: "al-14", name: "QATAR AIRWAYS", iataCode: "QR", icaoCode: "QTR", category: "International", status: "active" },
  { id: "al-15", name: "GARUDA INDONESIA", iataCode: "GA", icaoCode: "GIA", category: "International", status: "active" },
  { id: "al-16", name: "SINGAPORE AIR", iataCode: "SQ", icaoCode: "SIA", category: "International", status: "active" },
  { id: "al-17", name: "PSI AIR", iataCode: "PH", icaoCode: "PSI", category: "Domestic", status: "active" },
  { id: "al-18", name: "PAN PACIFIC", iataCode: "8Y", icaoCode: "AAY", category: "Domestic", status: "active" },
  { id: "al-19", name: "LEADING EDGE AIR SERVICES", iataCode: "LE", icaoCode: "LGE", category: "Charter", status: "active" },
  { id: "al-20", name: "AEROFACTOR LIMITED", iataCode: "VH", icaoCode: "AER", category: "Charter", status: "active" },
  { id: "al-21", name: "EMIRATES", iataCode: "EK", icaoCode: "UAE", category: "International", status: "active" },
  { id: "al-22", name: "AIRASIA INDONESIA", iataCode: "QZ", icaoCode: "AWQ", category: "International", status: "active" },
  { id: "al-23", name: "INTRA ASIA AIRLINES", iataCode: "GM", icaoCode: "IAR", category: "Domestic", status: "active" },
  { id: "al-24", name: "TIANJIN AIR CARGO", iataCode: "HT", icaoCode: "TCA", category: "Cargo", status: "active" },
  { id: "al-25", name: "WORLD CARGO AIRLINES", iataCode: "3G", icaoCode: "WCA", category: "Cargo", status: "active" },
  { id: "al-26", name: "CENTRAL AIRLINES", iataCode: "I9", icaoCode: "CTR", category: "Domestic", status: "active" },
  { id: "al-27", name: "ROYAL STAR AVIATION", iataCode: "RS", icaoCode: "RSA", category: "Charter", status: "active" },
];

const DEFAULT_AIRPORTS: Airport[] = [
  { id: "ap-1", name: "Francisco Bangoy International Airport (Davao)", icaoCode: "RPMD", iataCode: "DVO", region: "XI", latitude: 7.1255, longitude: 125.6460 },
  { id: "ap-2", name: "Ninoy Aquino International Airport (Manila)", icaoCode: "RPLL", iataCode: "MNL", region: "NCR", latitude: 14.5086, longitude: 121.0194 },
  { id: "ap-3", name: "Mactan-Cebu International Airport", icaoCode: "RPVM", iataCode: "CEB", region: "VII", latitude: 10.3075, longitude: 123.9794 },
  { id: "ap-4", name: "Iloilo International Airport", icaoCode: "RPVI", iataCode: "ILO", region: "VI", latitude: 10.7133, longitude: 122.5454 },
  { id: "ap-5", name: "Bohol-Panglao International Airport", icaoCode: "RPSP", iataCode: "TAG", region: "VII", latitude: 9.5564, longitude: 123.7714 },
  { id: "ap-6", name: "Laguindingan Airport (Cagayan de Oro)", icaoCode: "RPMY", iataCode: "CGY", region: "X", latitude: 8.6122, longitude: 124.4562 },
  { id: "ap-7", name: "Singapore Changi Airport", icaoCode: "WSSS", iataCode: "SIN", region: "Singapore", latitude: 1.3644, longitude: 103.9915 },
  { id: "ap-8", name: "Hamad International Airport (Doha)", icaoCode: "OTHH", iataCode: "DOH", region: "Qatar", latitude: 25.2731, longitude: 51.6081 },
];

const DEFAULT_AIRCRAFT_TYPES: AircraftType[] = [
  { id: "at-1", typeCode: "A320", manufacturer: "Airbus", model: "A320-200", defaultMaxPax: 180, defaultMaxCargoKg: 2500 },
  { id: "at-2", typeCode: "A321", manufacturer: "Airbus", model: "A321-200", defaultMaxPax: 220, defaultMaxCargoKg: 3000 },
  { id: "at-3", typeCode: "A321neo", manufacturer: "Airbus", model: "A321neo", defaultMaxPax: 236, defaultMaxCargoKg: 3500 },
  { id: "at-4", typeCode: "B737-8 MAX", manufacturer: "Boeing", model: "737 MAX 8", defaultMaxPax: 189, defaultMaxCargoKg: 3200 },
  { id: "at-5", typeCode: "ATR72", manufacturer: "ATR", model: "ATR 72-600", defaultMaxPax: 78, defaultMaxCargoKg: 1000 },
];

const DEFAULT_AIRCRAFT: Aircraft[] = [
  { id: "ac-1", registryNumber: "9V-SLL", aircraftTypeId: "at-1", airlineId: "al-16", maxPaxCapacity: 180, maxCargoKg: 2500, yearOfManufacture: 2018, status: "active" },
  { id: "ac-2", registryNumber: "9V-MBA", aircraftTypeId: "at-4", airlineId: "al-16", maxPaxCapacity: 189, maxCargoKg: 3200, yearOfManufacture: 2021, status: "active" },
  { id: "ac-3", registryNumber: "RP-C3224", aircraftTypeId: "at-2", airlineId: "al-1", maxPaxCapacity: 220, maxCargoKg: 3000, yearOfManufacture: 2016, status: "active" },
  { id: "ac-4", registryNumber: "RP-C8612", aircraftTypeId: "at-3", airlineId: "al-3", maxPaxCapacity: 236, maxCargoKg: 3500, yearOfManufacture: 2020, status: "active" },
  { id: "ac-5", registryNumber: "RP-C7252", aircraftTypeId: "at-5", airlineId: "al-4", maxPaxCapacity: 78, maxCargoKg: 1000, yearOfManufacture: 2019, status: "active" },
];

const DEFAULT_PILOTS: Pilot[] = [
  { id: "pi-1", fullName: "DE LEON, ENRIQUE", licenseNumber: "CAAP-PL-10252", licenseType: "ATP", licenseExpiry: "2028-12-31", airlineId: "al-1", status: "active", contactNumber: "+63 917 555 1024" },
  { id: "pi-2", fullName: "ADECER, JOSHUA", licenseNumber: "CAAP-PL-10928", licenseType: "ATP", licenseExpiry: "2028-06-30", airlineId: "al-1", status: "active", contactNumber: "+63 917 555 2048" },
  { id: "pi-3", fullName: "LAHER, MICHAEL", licenseNumber: "CAAP-PL-10111", licenseType: "ATP", licenseExpiry: "2027-11-15", airlineId: "al-3", status: "active", contactNumber: "+63 918 555 3012" },
  { id: "pi-4", fullName: "CUNANAN, ALBERT", licenseNumber: "CAAP-PL-10492", licenseType: "ATP", licenseExpiry: "2029-01-20", airlineId: "al-2", status: "active", contactNumber: "+63 919 555 4096" },
  { id: "pi-5", fullName: "TRIPOLE, RAMON", licenseNumber: "CAAP-PL-10515", licenseType: "ATP", licenseExpiry: "2028-03-12", airlineId: "al-5", status: "active", contactNumber: "+63 917 555 5022" },
];

const DEFAULT_CREW: CrewMember[] = [
  { id: "cr-1", fullName: "MARQUEZ, MAIA", role: "Cabin Crew Lead", badgeNumber: "CC-5024", airlineId: "al-1", baseAirportId: "ap-1", status: "active" },
  { id: "cr-2", fullName: "SANTOS, CARLOS", role: "Flight Attendant", badgeNumber: "FA-8120", airlineId: "al-1", baseAirportId: "ap-1", status: "active" },
  { id: "cr-3", fullName: "ALVAREZ, ANA", role: "Flight Attendant", badgeNumber: "FA-9103", airlineId: "al-3", baseAirportId: "ap-3", status: "active" },
  { id: "cr-4", fullName: "VERGARA, RYAN", role: "Loadmaster", badgeNumber: "LM-3301", airlineId: "al-25", baseAirportId: "ap-1", status: "active" },
];

const DEFAULT_MOVEMENTS: Movement[] = [
  {
    id: "m-1",
    movementDate: new Date().toISOString().split('T')[0],
    airportId: "ap-1",
    flightNoArrival: "PR 1811",
    flightNoDeparture: "PR 1812",
    origin: "MNL",
    destination: "MNL",
    aircraftTypeId: "at-1",
    aircraftId: "ac-3",
    pilotId: "pi-1",
    bayNo: 4,
    gateNo: 5,
    pbbOperator: "CUNANAN",
    landingTime: "08:15",
    takeoffTime: "09:15",
    pbbParkingIn: "08:20",
    pbbParkingOut: "09:10",
    pbbTackingIn: "08:25",
    pbbTackingOut: "09:05",
    paxInAdult: 154,
    paxInInfant: 6,
    paxOutAdult: 162,
    paxOutInfant: 4,
    cargoIn: 1200,
    cargoOut: 850,
    natureIn: "REGULAR",
    natureOut: "REGULAR",
    airlineId: "al-1",
    shift: "AM",
    status: "active",
    createdAt: new Date().toISOString()
  },
  {
    id: "m-2",
    movementDate: new Date().toISOString().split('T')[0],
    airportId: "ap-1",
    flightNoArrival: "5J 963",
    flightNoDeparture: "5J 964",
    origin: "CEB",
    destination: "CEB",
    aircraftTypeId: "at-2",
    aircraftId: "ac-4",
    pilotId: "pi-3",
    bayNo: 2,
    gateNo: 2,
    pbbOperator: "LAHER",
    landingTime: "10:30",
    takeoffTime: "11:30",
    pbbParkingIn: "10:35",
    pbbParkingOut: "11:25",
    pbbTackingIn: "10:40",
    pbbTackingOut: "11:20",
    paxInAdult: 202,
    paxInInfant: 12,
    paxOutAdult: 198,
    paxOutInfant: 9,
    cargoIn: 2100,
    cargoOut: 1500,
    natureIn: "REGULAR",
    natureOut: "REGULAR",
    airlineId: "al-3",
    shift: "AM",
    status: "active",
    createdAt: new Date().toISOString()
  },
  {
    id: "m-3",
    movementDate: new Date().toISOString().split('T')[0],
    airportId: "ap-1",
    flightNoArrival: "QR 936",
    flightNoDeparture: "QR 937",
    origin: "DOH",
    destination: "DOH",
    aircraftTypeId: "at-3",
    aircraftId: "ac-2",
    pilotId: "pi-2",
    bayNo: 1,
    gateNo: 1,
    pbbOperator: "TRIPOLE",
    landingTime: "14:15",
    takeoffTime: "15:45",
    pbbParkingIn: "14:22",
    pbbParkingOut: "15:38",
    pbbTackingIn: "14:28",
    pbbTackingOut: "15:32",
    paxInAdult: 224,
    paxInInfant: 18,
    paxOutAdult: 215,
    paxOutInfant: 14,
    cargoIn: 4500,
    cargoOut: 3800,
    natureIn: "REGULAR",
    natureOut: "REGULAR",
    airlineId: "al-14",
    shift: "PM",
    status: "active",
    createdAt: new Date().toISOString()
  }
];

const DEFAULT_NOTIFICATIONS: Notification[] = [
  { id: "nt-1", type: "weather", title: "Weather Advisory", message: "PAGASA raised TCWS Signal #1 in the Davao Region. Please log movements with care.", severity: "warning", isRead: false, createdAt: new Date().toISOString() },
  { id: "nt-2", type: "registration", title: "Airline Registered", message: "New airline 'QATAR AIRWAYS' (QR) was successfully seeded.", severity: "success", isRead: true, createdAt: new Date().toISOString() },
];

export const dataService = {
  initialize() {
    if (typeof window === 'undefined') return;
    
    if (!localStorage.getItem('adms_airports')) {
      localStorage.setItem('adms_airports', JSON.stringify(DEFAULT_AIRPORTS));
    }
    if (!localStorage.getItem('adms_airlines')) {
      localStorage.setItem('adms_airlines', JSON.stringify(DEFAULT_AIRLINES));
    }
    if (!localStorage.getItem('adms_aircraft_types')) {
      localStorage.setItem('adms_aircraft_types', JSON.stringify(DEFAULT_AIRCRAFT_TYPES));
    }
    if (!localStorage.getItem('adms_aircraft')) {
      localStorage.setItem('adms_aircraft', JSON.stringify(DEFAULT_AIRCRAFT));
    }
    if (!localStorage.getItem('adms_pilots')) {
      localStorage.setItem('adms_pilots', JSON.stringify(DEFAULT_PILOTS));
    }
    if (!localStorage.getItem('adms_crew')) {
      localStorage.setItem('adms_crew', JSON.stringify(DEFAULT_CREW));
    }
    if (!localStorage.getItem('adms_movements')) {
      localStorage.setItem('adms_movements', JSON.stringify(DEFAULT_MOVEMENTS));
    }
    if (!localStorage.getItem('adms_notifications')) {
      localStorage.setItem('adms_notifications', JSON.stringify(DEFAULT_NOTIFICATIONS));
    }
  },

  // Getters
  getAirports(): Airport[] {
    this.initialize();
    return JSON.parse(localStorage.getItem('adms_airports') || '[]');
  },

  getAirlines(): Airline[] {
    this.initialize();
    return JSON.parse(localStorage.getItem('adms_airlines') || '[]');
  },

  getAircraftTypes(): AircraftType[] {
    this.initialize();
    return JSON.parse(localStorage.getItem('adms_aircraft_types') || '[]');
  },

  getAircraft(): Aircraft[] {
    this.initialize();
    return JSON.parse(localStorage.getItem('adms_aircraft') || '[]');
  },

  getPilots(): Pilot[] {
    this.initialize();
    return JSON.parse(localStorage.getItem('adms_pilots') || '[]');
  },

  getCrew(): CrewMember[] {
    this.initialize();
    return JSON.parse(localStorage.getItem('adms_crew') || '[]');
  },

  getMovements(): Movement[] {
    this.initialize();
    return JSON.parse(localStorage.getItem('adms_movements') || '[]');
  },

  getNotifications(): Notification[] {
    this.initialize();
    return JSON.parse(localStorage.getItem('adms_notifications') || '[]');
  },

  // Setters / Adders
  addMovement(movement: Omit<Movement, 'id' | 'createdAt'>): Movement {
    this.initialize();
    const movements = this.getMovements();
    const newMovement: Movement = {
      ...movement,
      id: "m-" + Math.floor(Math.random() * 1000000),
      createdAt: new Date().toISOString()
    };
    movements.unshift(newMovement);
    localStorage.setItem('adms_movements', JSON.stringify(movements));

    // Side effect notification based on flight nature
    if (movement.natureIn === 'DIVERTED' || movement.natureOut === 'DIVERTED') {
      this.addNotification({
        type: 'diverted',
        title: 'Flight Diverted Alert',
        message: `Flight ${movement.flightNoArrival || movement.flightNoDeparture} has been logged as DIVERTED.`,
        severity: 'warning'
      });
    } else if (movement.natureIn === 'TECH PROB' || movement.natureOut === 'TECH PROB') {
      this.addNotification({
        type: 'tech_prob',
        title: 'Technical Problem Flight Alert',
        message: `Flight ${movement.flightNoArrival || movement.flightNoDeparture} returned due to a technical problem.`,
        severity: 'error'
      });
    }

    return newMovement;
  },

  deleteMovement(id: string) {
    this.initialize();
    const movements = this.getMovements().filter(m => m.id !== id);
    localStorage.setItem('adms_movements', JSON.stringify(movements));
  },

  addPilot(pilot: Omit<Pilot, 'id'>): Pilot {
    this.initialize();
    const pilots = this.getPilots();
    const newPilot: Pilot = {
      ...pilot,
      id: "pi-" + Math.floor(Math.random() * 1000000)
    };
    pilots.push(newPilot);
    localStorage.setItem('adms_pilots', JSON.stringify(pilots));
    
    this.addNotification({
      type: 'registration',
      title: 'Pilot Registered',
      message: `Pilot ${pilot.fullName} has been registered successfully.`,
      severity: 'success'
    });

    return newPilot;
  },

  addCrew(crew: Omit<CrewMember, 'id'>): CrewMember {
    this.initialize();
    const crews = this.getCrew();
    const newCrew: CrewMember = {
      ...crew,
      id: "cr-" + Math.floor(Math.random() * 1000000)
    };
    crews.push(newCrew);
    localStorage.setItem('adms_crew', JSON.stringify(crews));

    this.addNotification({
      type: 'registration',
      title: 'Crew Registered',
      message: `Crew member ${crew.fullName} has been registered successfully.`,
      severity: 'success'
    });

    return newCrew;
  },

  addAircraft(ac: Omit<Aircraft, 'id'>): Aircraft {
    this.initialize();
    const fleet = this.getAircraft();
    const newAC: Aircraft = {
      ...ac,
      id: "ac-" + Math.floor(Math.random() * 1000000)
    };
    fleet.push(newAC);
    localStorage.setItem('adms_aircraft', JSON.stringify(fleet));

    this.addNotification({
      type: 'registration',
      title: 'Aircraft Registered',
      message: `Aircraft Registry ${ac.registryNumber} has been registered successfully.`,
      severity: 'success'
    });

    return newAC;
  },

  addAirline(al: Omit<Airline, 'id' | 'status'>): Airline {
    this.initialize();
    const airlines = this.getAirlines();
    const newAirline: Airline = {
      ...al,
      id: "al-" + Math.floor(Math.random() * 1000000),
      status: "active"
    };
    airlines.push(newAirline);
    localStorage.setItem('adms_airlines', JSON.stringify(airlines));

    this.addNotification({
      type: 'registration',
      title: 'Airline Registered',
      message: `Airline company ${al.name} (${al.iataCode}) has been registered successfully.`,
      severity: 'success'
    });

    return newAirline;
  },

  addNotification(notif: Omit<Notification, 'id' | 'isRead' | 'createdAt'>): Notification {
    this.initialize();
    const notifications = this.getNotifications();
    const newNotif: Notification = {
      ...notif,
      id: "nt-" + Math.floor(Math.random() * 1000000),
      isRead: false,
      createdAt: new Date().toISOString()
    };
    notifications.unshift(newNotif);
    localStorage.setItem('adms_notifications', JSON.stringify(notifications));
    return newNotif;
  },

  markNotificationsRead() {
    this.initialize();
    const notifications = this.getNotifications().map(n => ({ ...n, isRead: true }));
    localStorage.setItem('adms_notifications', JSON.stringify(notifications));
  },

  clearNotifications() {
    this.initialize();
    localStorage.setItem('adms_notifications', JSON.stringify([]));
  }
};
