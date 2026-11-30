/**
 * Romanian municipality urbanism contacts for the permit tracker.
 *
 * ⚠️ NOT VERIFIED (MCA-SPEC-PERMITTRACKER-v1 §1, PT-1). Several e-mail / web
 * domains look wrong (pfrclujnapoca.ro, pfrmt.ro, ofrradea.ro). The tracker
 * shows only the office name + "check with the city hall" until Chat 2 checks
 * each row and sets `verified: true`.
 */

export interface CityContact {
  city: string;
  county: string;
  urbanismOffice: string;
  phone: string;
  email: string;
  chiefArchitect: string;
  address: string;
  website?: string;
  /** true only after someone checked phone, e-mail, address and site against the official city-hall page */
  verified: boolean;
}

export const CITY_CONTACTS: CityContact[] = [
  {
    city: "București",
    county: "București",
    urbanismOffice: "Direcția Generală de Urbanism și Amenajarea Teritoriului",
    phone: "+40 21 305 55 30",
    email: "urbanism@pmb.ro",
    chiefArchitect: "Arhitect Șef al Municipiului București",
    address: "Bd. Regina Elisabeta nr. 47, Sector 5",
    website: "https://www.pmb.ro",
    verified: false,
  },
  {
    city: "Cluj-Napoca",
    county: "Cluj",
    urbanismOffice: "Direcția Urbanism",
    phone: "+40 264 596 030",
    email: "urbanism@pfrclujnapoca.ro",
    chiefArchitect: "Arhitect Șef Municipiul Cluj-Napoca",
    address: "Str. Moților nr. 3, Cluj-Napoca",
    website: "https://www.pfrclujnapoca.ro",
    verified: false,
  },
  {
    city: "Timișoara",
    county: "Timiș",
    urbanismOffice: "Direcția Urbanism și Dezvoltare Urbană",
    phone: "+40 256 408 300",
    email: "urbanism@pfrmt.ro",
    chiefArchitect: "Arhitect Șef Municipiul Timișoara",
    address: "Bd. C.D. Loga nr. 1, Timișoara",
    website: "https://www.pfrmt.ro",
    verified: false,
  },
  {
    city: "Iași",
    county: "Iași",
    urbanismOffice: "Direcția Arhitectură și Urbanism",
    phone: "+40 232 267 582",
    email: "urbanism@primaria-iasi.ro",
    chiefArchitect: "Arhitect Șef Municipiul Iași",
    address: "Bd. Ștefan cel Mare și Sfânt nr. 45, Iași",
    website: "https://www.primaria-iasi.ro",
    verified: false,
  },
  {
    city: "Constanța",
    county: "Constanța",
    urbanismOffice: "Direcția Urbanism",
    phone: "+40 241 488 100",
    email: "urbanism@primaria-constanta.ro",
    chiefArchitect: "Arhitect Șef Municipiul Constanța",
    address: "Bd. Tomis nr. 51, Constanța",
    website: "https://www.primaria-constanta.ro",
    verified: false,
  },
  {
    city: "Brașov",
    county: "Brașov",
    urbanismOffice: "Direcția Arhitect Șef",
    phone: "+40 268 416 550",
    email: "urbanism@brasovcity.ro",
    chiefArchitect: "Arhitect Șef Municipiul Brașov",
    address: "Bd. Eroilor nr. 8, Brașov",
    website: "https://www.brasovcity.ro",
    verified: false,
  },
  {
    city: "Sibiu",
    county: "Sibiu",
    urbanismOffice: "Direcția Amenajarea Teritoriului și Urbanism",
    phone: "+40 269 208 800",
    email: "urbanism@sibiu.ro",
    chiefArchitect: "Arhitect Șef Municipiul Sibiu",
    address: "Str. Samuel Brukenthal nr. 2, Sibiu",
    website: "https://www.sibiu.ro",
    verified: false,
  },
  {
    city: "Oradea",
    county: "Bihor",
    urbanismOffice: "Direcția Tehnică — Urbanism",
    phone: "+40 259 437 000",
    email: "urbanism@ofrradea.ro",
    chiefArchitect: "Arhitect Șef Municipiul Oradea",
    address: "Piața Unirii nr. 1, Oradea",
    website: "https://www.oradea.ro",
    verified: false,
  },
  {
    city: "Craiova",
    county: "Dolj",
    urbanismOffice: "Direcția Urbanism și Amenajarea Teritoriului",
    phone: "+40 251 415 907",
    email: "urbanism@primariacraiova.ro",
    chiefArchitect: "Arhitect Șef Municipiul Craiova",
    address: "Str. A.I. Cuza nr. 7, Craiova",
    website: "https://www.primariacraiova.ro",
    verified: false,
  },
  {
    city: "Galați",
    county: "Galați",
    urbanismOffice: "Direcția Urbanism și Amenajarea Teritoriului",
    phone: "+40 236 307 710",
    email: "urbanism@primaria.galati.ro",
    chiefArchitect: "Arhitect Șef Municipiul Galați",
    address: "Str. Domnească nr. 38, Galați",
    website: "https://www.primaria.galati.ro",
    verified: false,
  },
  {
    city: "Ploiești",
    county: "Prahova",
    urbanismOffice: "Direcția Generală de Urbanism",
    phone: "+40 244 516 699",
    email: "urbanism@ploiesti.ro",
    chiefArchitect: "Arhitect Șef Municipiul Ploiești",
    address: "Piața Eroilor nr. 1A, Ploiești",
    website: "https://www.ploiesti.ro",
    verified: false,
  },
  {
    city: "Pitești",
    county: "Argeș",
    urbanismOffice: "Direcția Urbanism",
    phone: "+40 248 213 994",
    email: "urbanism@primariapitesti.ro",
    chiefArchitect: "Arhitect Șef Municipiul Pitești",
    address: "Str. Victoriei nr. 24, Pitești",
    website: "https://www.primariapitesti.ro",
    verified: false,
  },
];
