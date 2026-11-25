// Hard-coded sample data for step 1 (screens only). Replaced by the database in later steps.
// All times are UTC ISO strings; the UI shows them in Europe/Stockholm.

export type Course = { code: string; name: string; credits: number };
export type Book = { id: string; title: string; authors: string; edition: string; isbn: string; courseCodes: string[] };
export type User = { id: string; nickname: string };
export type Slot = { id: string; startsAt: string; place: string; booked: boolean };
export type Listing = {
  id: string; bookId: string; courseCode: string; sellerId: string;
  /** null = free */ priceSek: number | null;
  condition: string; description: string; createdAt: string;
  status: "active" | "reserved"; slots: Slot[];
};
export type Message = { id: string; fromId: string; body: string; sentAt: string };
export type Booking = { id: string; listingId: string; slotId: string; buyerId: string; status: "confirmed" | "pending" | "cancelled"; messages: Message[] };

/** The demo user currently "signed in" on these sample screens. */
export const CURRENT_USER_ID = "u-anna";

export const users: User[] = [
 {
  "id": "u-anna",
  "nickname": "Anna"
 },
 {
  "id": "u-omar",
  "nickname": "Omar"
 },
 {
  "id": "u-sofia",
  "nickname": "Sofia"
 },
 {
  "id": "u-erik",
  "nickname": "erik_k"
 },
 {
  "id": "u-lina",
  "nickname": "LinaReads"
 },
 {
  "id": "u-jonas",
  "nickname": "jonas.b"
 },
 {
  "id": "u-maja",
  "nickname": "Maja_HKR"
 },
 {
  "id": "u-ali",
  "nickname": "AliStudent"
 }
];

export const courses: Course[] = [
 {
  "code": "DA121G",
  "name": "Introduction to Programming",
  "credits": 7.5
 },
 {
  "code": "DA134G",
  "name": "Object-Oriented Programming",
  "credits": 7.5
 },
 {
  "code": "DA156G",
  "name": "Databases",
  "credits": 7.5
 },
 {
  "code": "DA172G",
  "name": "Web Development",
  "credits": 7.5
 },
 {
  "code": "DA210G",
  "name": "Algorithms and Data Structures",
  "credits": 7.5
 },
 {
  "code": "DA245G",
  "name": "Software Engineering",
  "credits": 7.5
 },
 {
  "code": "MA111G",
  "name": "Calculus I",
  "credits": 7.5
 },
 {
  "code": "MA123G",
  "name": "Linear Algebra",
  "credits": 7.5
 },
 {
  "code": "MA140G",
  "name": "Statistics for Engineers",
  "credits": 7.5
 },
 {
  "code": "FE101G",
  "name": "Business Economics",
  "credits": 7.5
 },
 {
  "code": "FE115G",
  "name": "Marketing Fundamentals",
  "credits": 7.5
 },
 {
  "code": "FE130G",
  "name": "Financial Accounting",
  "credits": 7.5
 },
 {
  "code": "FE152G",
  "name": "Organisation and Leadership",
  "credits": 7.5
 },
 {
  "code": "FE210G",
  "name": "Corporate Finance",
  "credits": 7.5
 },
 {
  "code": "OM111G",
  "name": "Anatomy and Physiology",
  "credits": 15
 },
 {
  "code": "OM124G",
  "name": "Nursing: Basic Care",
  "credits": 15
 },
 {
  "code": "OM140G",
  "name": "Pharmacology",
  "credits": 7.5
 },
 {
  "code": "OM205G",
  "name": "Public Health",
  "credits": 7.5
 },
 {
  "code": "PS101G",
  "name": "Introduction to Psychology",
  "credits": 15
 },
 {
  "code": "PS120G",
  "name": "Developmental Psychology",
  "credits": 7.5
 },
 {
  "code": "PS135G",
  "name": "Social Psychology",
  "credits": 7.5
 },
 {
  "code": "PE101G",
  "name": "Learning and Teaching",
  "credits": 15
 },
 {
  "code": "PE130G",
  "name": "Special Needs Education",
  "credits": 7.5
 },
 {
  "code": "PE150G",
  "name": "Childhood and Society",
  "credits": 7.5
 },
 {
  "code": "ML101G",
  "name": "Food and Nutrition",
  "credits": 7.5
 },
 {
  "code": "ML120G",
  "name": "Food Chemistry",
  "credits": 7.5
 },
 {
  "code": "ML140G",
  "name": "Food Microbiology",
  "credits": 7.5
 },
 {
  "code": "EN101G",
  "name": "Academic English",
  "credits": 7.5
 },
 {
  "code": "SO101G",
  "name": "Introduction to Sociology",
  "credits": 15
 },
 {
  "code": "RV101G",
  "name": "Introduction to Law",
  "credits": 7.5
 }
];

export const books: Book[] = [
 {
  "id": "b1",
  "title": "Think Python",
  "authors": "Allen B. Downey",
  "edition": "2nd",
  "isbn": "9781491939369",
  "courseCodes": [
   "DA121G"
  ]
 },
 {
  "id": "b2",
  "title": "Java: How to Program",
  "authors": "Paul Deitel, Harvey Deitel",
  "edition": "11th",
  "isbn": "9780134743356",
  "courseCodes": [
   "DA134G",
   "DA121G"
  ]
 },
 {
  "id": "b3",
  "title": "Database System Concepts",
  "authors": "Abraham Silberschatz et al.",
  "edition": "7th",
  "isbn": "9780078022159",
  "courseCodes": [
   "DA156G"
  ]
 },
 {
  "id": "b4",
  "title": "Learning Web Design",
  "authors": "Jennifer Robbins",
  "edition": "5th",
  "isbn": "9781491960202",
  "courseCodes": [
   "DA172G"
  ]
 },
 {
  "id": "b5",
  "title": "Introduction to Algorithms",
  "authors": "Thomas H. Cormen et al.",
  "edition": "4th",
  "isbn": "9780262046305",
  "courseCodes": [
   "DA210G"
  ]
 },
 {
  "id": "b6",
  "title": "Software Engineering",
  "authors": "Ian Sommerville",
  "edition": "10th",
  "isbn": "9780133943030",
  "courseCodes": [
   "DA245G",
   "DA134G"
  ]
 },
 {
  "id": "b7",
  "title": "Calculus: Early Transcendentals",
  "authors": "James Stewart",
  "edition": "8th",
  "isbn": "9781285741550",
  "courseCodes": [
   "MA111G"
  ]
 },
 {
  "id": "b8",
  "title": "Linear Algebra and Its Applications",
  "authors": "David C. Lay",
  "edition": "5th",
  "isbn": "9780321982384",
  "courseCodes": [
   "MA123G"
  ]
 },
 {
  "id": "b9",
  "title": "Probability and Statistics for Engineers",
  "authors": "Ronald E. Walpole",
  "edition": "9th",
  "isbn": "9780321629111",
  "courseCodes": [
   "MA140G",
   "PS101G"
  ]
 },
 {
  "id": "b10",
  "title": "Principles of Economics",
  "authors": "N. Gregory Mankiw",
  "edition": "8th",
  "isbn": "9781305585126",
  "courseCodes": [
   "FE101G",
   "FE210G"
  ]
 },
 {
  "id": "b11",
  "title": "Principles of Marketing",
  "authors": "Philip Kotler, Gary Armstrong",
  "edition": "17th",
  "isbn": "9780135766699",
  "courseCodes": [
   "FE115G"
  ]
 },
 {
  "id": "b12",
  "title": "Financial Accounting",
  "authors": "Jerry J. Weygandt",
  "edition": "11th",
  "isbn": "9781119594598",
  "courseCodes": [
   "FE130G"
  ]
 },
 {
  "id": "b13",
  "title": "Organizational Behavior",
  "authors": "Stephen P. Robbins",
  "edition": "18th",
  "isbn": "9780134729329",
  "courseCodes": [
   "FE152G",
   "PS135G"
  ]
 },
 {
  "id": "b14",
  "title": "Corporate Finance",
  "authors": "Jonathan Berk, Peter DeMarzo",
  "edition": "5th",
  "isbn": "9780134083278",
  "courseCodes": [
   "FE210G"
  ]
 },
 {
  "id": "b15",
  "title": "Human Anatomy & Physiology",
  "authors": "Elaine N. Marieb",
  "edition": "11th",
  "isbn": "9780134580999",
  "courseCodes": [
   "OM111G",
   "OM124G"
  ]
 },
 {
  "id": "b16",
  "title": "Fundamentals of Nursing",
  "authors": "Patricia A. Potter",
  "edition": "10th",
  "isbn": "9780323677721",
  "courseCodes": [
   "OM124G"
  ]
 },
 {
  "id": "b17",
  "title": "Pharmacology for Nurses",
  "authors": "Michael P. Adams",
  "edition": "6th",
  "isbn": "9780135218334",
  "courseCodes": [
   "OM140G"
  ]
 },
 {
  "id": "b18",
  "title": "Public Health: What It Is and How It Works",
  "authors": "Bernard J. Turnock",
  "edition": "7th",
  "isbn": "9781284224160",
  "courseCodes": [
   "OM205G",
   "SO101G"
  ]
 },
 {
  "id": "b19",
  "title": "Psychology",
  "authors": "Peter Gray, David Bjorklund",
  "edition": "8th",
  "isbn": "9781319015145",
  "courseCodes": [
   "PS101G"
  ]
 },
 {
  "id": "b20",
  "title": "The Developing Person Through the Life Span",
  "authors": "Kathleen Stassen Berger",
  "edition": "11th",
  "isbn": "9781319191764",
  "courseCodes": [
   "PS120G",
   "PE150G"
  ]
 },
 {
  "id": "b21",
  "title": "Social Psychology",
  "authors": "David G. Myers",
  "edition": "13th",
  "isbn": "9781260397116",
  "courseCodes": [
   "PS135G"
  ]
 },
 {
  "id": "b22",
  "title": "Visible Learning",
  "authors": "John Hattie",
  "edition": "1st",
  "isbn": "9780415476188",
  "courseCodes": [
   "PE101G"
  ]
 },
 {
  "id": "b23",
  "title": "Inclusive Education",
  "authors": "Mel Ainscow",
  "edition": "2nd",
  "isbn": "9781138307780",
  "courseCodes": [
   "PE130G"
  ]
 },
 {
  "id": "b24",
  "title": "Sociology",
  "authors": "Anthony Giddens, Philip W. Sutton",
  "edition": "9th",
  "isbn": "9781509539321",
  "courseCodes": [
   "SO101G",
   "PE150G"
  ]
 },
 {
  "id": "b25",
  "title": "Understanding Nutrition",
  "authors": "Ellie Whitney, Sharon Rolfes",
  "edition": "16th",
  "isbn": "9780357708194",
  "courseCodes": [
   "ML101G"
  ]
 },
 {
  "id": "b26",
  "title": "Food Chemistry",
  "authors": "H.-D. Belitz",
  "edition": "4th",
  "isbn": "9783540699330",
  "courseCodes": [
   "ML120G"
  ]
 },
 {
  "id": "b27",
  "title": "Food Microbiology",
  "authors": "Martin R. Adams",
  "edition": "5th",
  "isbn": "9781788016308",
  "courseCodes": [
   "ML140G",
   "ML120G"
  ]
 },
 {
  "id": "b28",
  "title": "English Grammar in Use",
  "authors": "Raymond Murphy",
  "edition": "5th",
  "isbn": "9781108457651",
  "courseCodes": [
   "EN101G"
  ]
 },
 {
  "id": "b29",
  "title": "Academic Writing for Graduate Students",
  "authors": "John M. Swales",
  "edition": "3rd",
  "isbn": "9780472034758",
  "courseCodes": [
   "EN101G"
  ]
 },
 {
  "id": "b30",
  "title": "Introduction to Law",
  "authors": "Jaap Hage, Bram Akkermans",
  "edition": "2nd",
  "isbn": "9783319579511",
  "courseCodes": [
   "RV101G"
  ]
 }
];

export const listings: Listing[] = [
 {
  "id": "l1",
  "bookId": "b1",
  "courseCode": "DA121G",
  "sellerId": "u-sofia",
  "priceSek": 250,
  "condition": "Fair",
  "description": "Some highlighting in chapters 1-4.",
  "createdAt": "2026-11-25T08:00:00Z",
  "status": "active",
  "slots": [
   {
    "id": "s1-1",
    "startsAt": "2026-11-26T08:00:00Z",
    "place": "Library entrance, Kristianstad campus",
    "booked": true
   },
   {
    "id": "s1-2",
    "startsAt": "2026-11-28T11:00:00Z",
    "place": "Bus stop outside campus",
    "booked": true
   },
   {
    "id": "s1-3",
    "startsAt": "2026-11-30T14:00:00Z",
    "place": "Bus stop outside campus",
    "booked": true
   },
   {
    "id": "s1-4",
    "startsAt": "2026-11-27T09:00:00Z",
    "place": "Bus stop outside campus",
    "booked": true
   }
  ]
 },
 {
  "id": "l2",
  "bookId": "b2",
  "courseCode": "DA134G",
  "sellerId": "u-maja",
  "priceSek": null,
  "condition": "Worn",
  "description": "Some highlighting in chapters 1-4.",
  "createdAt": "2026-11-24T09:07:00Z",
  "status": "active",
  "slots": [
   {
    "id": "s2-1",
    "startsAt": "2026-11-27T09:00:00Z",
    "place": "Bus stop outside campus",
    "booked": true
   }
  ]
 },
 {
  "id": "l3",
  "bookId": "b3",
  "courseCode": "DA156G",
  "sellerId": "u-anna",
  "priceSek": 150,
  "condition": "Fair",
  "description": "No markings, kept in a cover.",
  "createdAt": "2026-11-23T10:14:00Z",
  "status": "active",
  "slots": [
   {
    "id": "s3-1",
    "startsAt": "2026-11-28T10:00:00Z",
    "place": "Caf\u00e9 in building 7",
    "booked": true
   }
  ]
 },
 {
  "id": "l4",
  "bookId": "b4",
  "courseCode": "DA172G",
  "sellerId": "u-lina",
  "priceSek": 50,
  "condition": "Worn",
  "description": "No markings, kept in a cover.",
  "createdAt": "2026-11-22T11:21:00Z",
  "status": "active",
  "slots": [
   {
    "id": "s4-1",
    "startsAt": "2026-11-29T11:00:00Z",
    "place": "Library entrance, Kristianstad campus",
    "booked": false
   },
   {
    "id": "s4-2",
    "startsAt": "2026-11-26T14:00:00Z",
    "place": "Caf\u00e9 in building 7",
    "booked": false
   }
  ]
 },
 {
  "id": "l5",
  "bookId": "b5",
  "courseCode": "DA210G",
  "sellerId": "u-maja",
  "priceSek": 80,
  "condition": "Worn",
  "description": "Spine slightly bent, all pages intact.",
  "createdAt": "2026-11-21T12:28:00Z",
  "status": "active",
  "slots": [
   {
    "id": "s5-1",
    "startsAt": "2026-11-30T12:00:00Z",
    "place": "Student union lounge",
    "booked": false
   },
   {
    "id": "s5-2",
    "startsAt": "2026-11-27T15:00:00Z",
    "place": "Student union lounge",
    "booked": false
   },
   {
    "id": "s5-3",
    "startsAt": "2026-11-29T10:00:00Z",
    "place": "Caf\u00e9 in building 7",
    "booked": false
   }
  ]
 },
 {
  "id": "l6",
  "bookId": "b6",
  "courseCode": "DA134G",
  "sellerId": "u-jonas",
  "priceSek": 250,
  "condition": "Like new",
  "description": "Cover a bit worn.",
  "createdAt": "2026-11-20T13:35:00Z",
  "status": "reserved",
  "slots": [
   {
    "id": "s6-1",
    "startsAt": "2026-11-26T13:00:00Z",
    "place": "Main entrance, building 1",
    "booked": false
   },
   {
    "id": "s6-2",
    "startsAt": "2026-11-28T08:00:00Z",
    "place": "Library entrance, Kristianstad campus",
    "booked": true
   },
   {
    "id": "s6-3",
    "startsAt": "2026-11-30T11:00:00Z",
    "place": "Student union lounge",
    "booked": true
   },
   {
    "id": "s6-4",
    "startsAt": "2026-11-27T14:00:00Z",
    "place": "Main entrance, building 1",
    "booked": true
   }
  ]
 },
 {
  "id": "l7",
  "bookId": "b7",
  "courseCode": "MA111G",
  "sellerId": "u-jonas",
  "priceSek": null,
  "condition": "Fair",
  "description": "Cover a bit worn.",
  "createdAt": "2026-11-19T14:42:00Z",
  "status": "active",
  "slots": [
   {
    "id": "s7-1",
    "startsAt": "2026-11-27T14:00:00Z",
    "place": "Main entrance, building 1",
    "booked": false
   },
   {
    "id": "s7-2",
    "startsAt": "2026-11-29T09:00:00Z",
    "place": "Bus stop outside campus",
    "booked": false
   },
   {
    "id": "s7-3",
    "startsAt": "2026-11-26T12:00:00Z",
    "place": "Library entrance, Kristianstad campus",
    "booked": false
   }
  ]
 },
 {
  "id": "l8",
  "bookId": "b8",
  "courseCode": "MA123G",
  "sellerId": "u-anna",
  "priceSek": 50,
  "condition": "Fair",
  "description": "Spine slightly bent, all pages intact.",
  "createdAt": "2026-11-18T15:49:00Z",
  "status": "active",
  "slots": [
   {
    "id": "s8-1",
    "startsAt": "2026-11-28T15:00:00Z",
    "place": "Bus stop outside campus",
    "booked": false
   },
   {
    "id": "s8-2",
    "startsAt": "2026-11-30T10:00:00Z",
    "place": "Student union lounge",
    "booked": true
   },
   {
    "id": "s8-3",
    "startsAt": "2026-11-27T13:00:00Z",
    "place": "Student union lounge",
    "booked": false
   }
  ]
 },
 {
  "id": "l9",
  "bookId": "b9",
  "courseCode": "PS101G",
  "sellerId": "u-omar",
  "priceSek": null,
  "condition": "Fair",
  "description": "Includes my summary sheet.",
  "createdAt": "2026-11-17T16:56:00Z",
  "status": "active",
  "slots": [
   {
    "id": "s9-1",
    "startsAt": "2026-11-29T08:00:00Z",
    "place": "Library entrance, Kristianstad campus",
    "booked": true
   },
   {
    "id": "s9-2",
    "startsAt": "2026-11-26T11:00:00Z",
    "place": "Main entrance, building 1",
    "booked": true
   },
   {
    "id": "s9-3",
    "startsAt": "2026-11-28T14:00:00Z",
    "place": "Caf\u00e9 in building 7",
    "booked": false
   },
   {
    "id": "s9-4",
    "startsAt": "2026-11-30T09:00:00Z",
    "place": "Student union lounge",
    "booked": true
   }
  ]
 },
 {
  "id": "l10",
  "bookId": "b10",
  "courseCode": "FE101G",
  "sellerId": "u-sofia",
  "priceSek": 120,
  "condition": "Good",
  "description": "Some highlighting in chapters 1-4.",
  "createdAt": "2026-11-16T17:03:00Z",
  "status": "active",
  "slots": [
   {
    "id": "s10-1",
    "startsAt": "2026-11-30T09:00:00Z",
    "place": "Bus stop outside campus",
    "booked": true
   },
   {
    "id": "s10-2",
    "startsAt": "2026-11-27T12:00:00Z",
    "place": "Student union lounge",
    "booked": false
   },
   {
    "id": "s10-3",
    "startsAt": "2026-11-29T15:00:00Z",
    "place": "Student union lounge",
    "booked": false
   },
   {
    "id": "s10-4",
    "startsAt": "2026-11-26T10:00:00Z",
    "place": "Caf\u00e9 in building 7",
    "booked": true
   }
  ]
 },
 {
  "id": "l11",
  "bookId": "b11",
  "courseCode": "FE115G",
  "sellerId": "u-sofia",
  "priceSek": 50,
  "condition": "Fair",
  "description": "Cover a bit worn.",
  "createdAt": "2026-11-15T08:10:00Z",
  "status": "active",
  "slots": [
   {
    "id": "s11-1",
    "startsAt": "2026-11-26T10:00:00Z",
    "place": "Main entrance, building 1",
    "booked": true
   },
   {
    "id": "s11-2",
    "startsAt": "2026-11-28T13:00:00Z",
    "place": "Student union lounge",
    "booked": false
   },
   {
    "id": "s11-3",
    "startsAt": "2026-11-30T08:00:00Z",
    "place": "Bus stop outside campus",
    "booked": false
   }
  ]
 },
 {
  "id": "l12",
  "bookId": "b12",
  "courseCode": "FE130G",
  "sellerId": "u-anna",
  "priceSek": 200,
  "condition": "Worn",
  "description": "Some highlighting in chapters 1-4.",
  "createdAt": "2026-11-14T09:17:00Z",
  "status": "active",
  "slots": [
   {
    "id": "s12-1",
    "startsAt": "2026-11-27T11:00:00Z",
    "place": "Student union lounge",
    "booked": false
   },
   {
    "id": "s12-2",
    "startsAt": "2026-11-29T14:00:00Z",
    "place": "Student union lounge",
    "booked": false
   },
   {
    "id": "s12-3",
    "startsAt": "2026-11-26T09:00:00Z",
    "place": "Library entrance, Kristianstad campus",
    "booked": true
   },
   {
    "id": "s12-4",
    "startsAt": "2026-11-28T12:00:00Z",
    "place": "Caf\u00e9 in building 7",
    "booked": false
   }
  ]
 },
 {
  "id": "l13",
  "bookId": "b13",
  "courseCode": "FE152G",
  "sellerId": "u-sofia",
  "priceSek": null,
  "condition": "Good",
  "description": "Includes my summary sheet.",
  "createdAt": "2026-11-13T10:24:00Z",
  "status": "active",
  "slots": [
   {
    "id": "s13-1",
    "startsAt": "2026-11-28T12:00:00Z",
    "place": "Main entrance, building 1",
    "booked": false
   }
  ]
 },
 {
  "id": "l14",
  "bookId": "b14",
  "courseCode": "FE210G",
  "sellerId": "u-lina",
  "priceSek": 300,
  "condition": "Fair",
  "description": "Spine slightly bent, all pages intact.",
  "createdAt": "2026-11-12T11:31:00Z",
  "status": "active",
  "slots": [
   {
    "id": "s14-1",
    "startsAt": "2026-11-29T13:00:00Z",
    "place": "Bus stop outside campus",
    "booked": false
   },
   {
    "id": "s14-2",
    "startsAt": "2026-11-26T08:00:00Z",
    "place": "Library entrance, Kristianstad campus",
    "booked": true
   },
   {
    "id": "s14-3",
    "startsAt": "2026-11-28T11:00:00Z",
    "place": "Student union lounge",
    "booked": false
   }
  ]
 },
 {
  "id": "l15",
  "bookId": "b15",
  "courseCode": "OM124G",
  "sellerId": "u-omar",
  "priceSek": null,
  "condition": "Good",
  "description": "Cover a bit worn.",
  "createdAt": "2026-11-11T12:38:00Z",
  "status": "active",
  "slots": [
   {
    "id": "s15-1",
    "startsAt": "2026-11-30T14:00:00Z",
    "place": "Main entrance, building 1",
    "booked": false
   },
   {
    "id": "s15-2",
    "startsAt": "2026-11-27T09:00:00Z",
    "place": "Caf\u00e9 in building 7",
    "booked": false
   },
   {
    "id": "s15-3",
    "startsAt": "2026-11-29T12:00:00Z",
    "place": "Caf\u00e9 in building 7",
    "booked": false
   }
  ]
 },
 {
  "id": "l16",
  "bookId": "b16",
  "courseCode": "OM124G",
  "sellerId": "u-anna",
  "priceSek": 200,
  "condition": "Good",
  "description": "Includes my summary sheet.",
  "createdAt": "2026-11-10T13:45:00Z",
  "status": "active",
  "slots": [
   {
    "id": "s16-1",
    "startsAt": "2026-11-26T15:00:00Z",
    "place": "Library entrance, Kristianstad campus",
    "booked": false
   },
   {
    "id": "s16-2",
    "startsAt": "2026-11-28T10:00:00Z",
    "place": "Main entrance, building 1",
    "booked": false
   },
   {
    "id": "s16-3",
    "startsAt": "2026-11-30T13:00:00Z",
    "place": "Caf\u00e9 in building 7",
    "booked": false
   }
  ]
 },
 {
  "id": "l17",
  "bookId": "b17",
  "courseCode": "OM140G",
  "sellerId": "u-erik",
  "priceSek": 200,
  "condition": "Like new",
  "description": "Some highlighting in chapters 1-4.",
  "createdAt": "2026-11-09T14:52:00Z",
  "status": "active",
  "slots": [
   {
    "id": "s17-1",
    "startsAt": "2026-11-27T08:00:00Z",
    "place": "Student union lounge",
    "booked": false
   },
   {
    "id": "s17-2",
    "startsAt": "2026-11-29T11:00:00Z",
    "place": "Caf\u00e9 in building 7",
    "booked": true
   }
  ]
 },
 {
  "id": "l18",
  "bookId": "b18",
  "courseCode": "SO101G",
  "sellerId": "u-ali",
  "priceSek": 80,
  "condition": "Good",
  "description": "Some highlighting in chapters 1-4.",
  "createdAt": "2026-11-08T15:59:00Z",
  "status": "reserved",
  "slots": [
   {
    "id": "s18-1",
    "startsAt": "2026-11-28T09:00:00Z",
    "place": "Caf\u00e9 in building 7",
    "booked": false
   },
   {
    "id": "s18-2",
    "startsAt": "2026-11-30T12:00:00Z",
    "place": "Main entrance, building 1",
    "booked": false
   },
   {
    "id": "s18-3",
    "startsAt": "2026-11-27T15:00:00Z",
    "place": "Main entrance, building 1",
    "booked": false
   }
  ]
 },
 {
  "id": "l19",
  "bookId": "b19",
  "courseCode": "PS101G",
  "sellerId": "u-erik",
  "priceSek": null,
  "condition": "Like new",
  "description": "Cover a bit worn.",
  "createdAt": "2026-11-07T16:06:00Z",
  "status": "active",
  "slots": [
   {
    "id": "s19-1",
    "startsAt": "2026-11-29T10:00:00Z",
    "place": "Caf\u00e9 in building 7",
    "booked": false
   },
   {
    "id": "s19-2",
    "startsAt": "2026-11-26T13:00:00Z",
    "place": "Bus stop outside campus",
    "booked": false
   },
   {
    "id": "s19-3",
    "startsAt": "2026-11-28T08:00:00Z",
    "place": "Student union lounge",
    "booked": false
   }
  ]
 },
 {
  "id": "l20",
  "bookId": "b20",
  "courseCode": "PE150G",
  "sellerId": "u-maja",
  "priceSek": null,
  "condition": "Like new",
  "description": "Cover a bit worn.",
  "createdAt": "2026-11-06T17:13:00Z",
  "status": "active",
  "slots": [
   {
    "id": "s20-1",
    "startsAt": "2026-11-30T11:00:00Z",
    "place": "Student union lounge",
    "booked": false
   },
   {
    "id": "s20-2",
    "startsAt": "2026-11-27T14:00:00Z",
    "place": "Student union lounge",
    "booked": false
   }
  ]
 },
 {
  "id": "l21",
  "bookId": "b21",
  "courseCode": "PS135G",
  "sellerId": "u-maja",
  "priceSek": 50,
  "condition": "Good",
  "description": "Includes my summary sheet.",
  "createdAt": "2026-11-05T08:20:00Z",
  "status": "active",
  "slots": [
   {
    "id": "s21-1",
    "startsAt": "2026-11-26T12:00:00Z",
    "place": "Caf\u00e9 in building 7",
    "booked": true
   }
  ]
 },
 {
  "id": "l22",
  "bookId": "b22",
  "courseCode": "PE101G",
  "sellerId": "u-sofia",
  "priceSek": 250,
  "condition": "Good",
  "description": "No markings, kept in a cover.",
  "createdAt": "2026-11-04T09:27:00Z",
  "status": "active",
  "slots": [
   {
    "id": "s22-1",
    "startsAt": "2026-11-27T13:00:00Z",
    "place": "Main entrance, building 1",
    "booked": true
   },
   {
    "id": "s22-2",
    "startsAt": "2026-11-29T08:00:00Z",
    "place": "Bus stop outside campus",
    "booked": true
   },
   {
    "id": "s22-3",
    "startsAt": "2026-11-26T11:00:00Z",
    "place": "Library entrance, Kristianstad campus",
    "booked": false
   },
   {
    "id": "s22-4",
    "startsAt": "2026-11-28T14:00:00Z",
    "place": "Library entrance, Kristianstad campus",
    "booked": false
   }
  ]
 },
 {
  "id": "l23",
  "bookId": "b23",
  "courseCode": "PE130G",
  "sellerId": "u-erik",
  "priceSek": null,
  "condition": "Like new",
  "description": "Cover a bit worn.",
  "createdAt": "2026-11-03T10:34:00Z",
  "status": "active",
  "slots": [
   {
    "id": "s23-1",
    "startsAt": "2026-11-28T14:00:00Z",
    "place": "Bus stop outside campus",
    "booked": true
   },
   {
    "id": "s23-2",
    "startsAt": "2026-11-30T09:00:00Z",
    "place": "Bus stop outside campus",
    "booked": false
   },
   {
    "id": "s23-3",
    "startsAt": "2026-11-27T12:00:00Z",
    "place": "Bus stop outside campus",
    "booked": false
   }
  ]
 },
 {
  "id": "l24",
  "bookId": "b24",
  "courseCode": "SO101G",
  "sellerId": "u-anna",
  "priceSek": 100,
  "condition": "Good",
  "description": "Pencil notes in margins, easy to erase.",
  "createdAt": "2026-11-02T11:41:00Z",
  "status": "active",
  "slots": [
   {
    "id": "s24-1",
    "startsAt": "2026-11-29T15:00:00Z",
    "place": "Bus stop outside campus",
    "booked": true
   },
   {
    "id": "s24-2",
    "startsAt": "2026-11-26T10:00:00Z",
    "place": "Caf\u00e9 in building 7",
    "booked": false
   },
   {
    "id": "s24-3",
    "startsAt": "2026-11-28T13:00:00Z",
    "place": "Library entrance, Kristianstad campus",
    "booked": false
   },
   {
    "id": "s24-4",
    "startsAt": "2026-11-30T08:00:00Z",
    "place": "Caf\u00e9 in building 7",
    "booked": false
   }
  ]
 },
 {
  "id": "l25",
  "bookId": "b25",
  "courseCode": "ML101G",
  "sellerId": "u-omar",
  "priceSek": 80,
  "condition": "Worn",
  "description": "Some highlighting in chapters 1-4.",
  "createdAt": "2026-11-25T12:48:00Z",
  "status": "active",
  "slots": [
   {
    "id": "s25-1",
    "startsAt": "2026-11-30T08:00:00Z",
    "place": "Main entrance, building 1",
    "booked": false
   }
  ]
 },
 {
  "id": "l26",
  "bookId": "b26",
  "courseCode": "ML120G",
  "sellerId": "u-lina",
  "priceSek": null,
  "condition": "Like new",
  "description": "Pencil notes in margins, easy to erase.",
  "createdAt": "2026-11-24T13:55:00Z",
  "status": "active",
  "slots": [
   {
    "id": "s26-1",
    "startsAt": "2026-11-26T09:00:00Z",
    "place": "Library entrance, Kristianstad campus",
    "booked": false
   }
  ]
 },
 {
  "id": "l27",
  "bookId": "b27",
  "courseCode": "ML120G",
  "sellerId": "u-erik",
  "priceSek": 120,
  "condition": "Fair",
  "description": "No markings, kept in a cover.",
  "createdAt": "2026-11-23T14:02:00Z",
  "status": "active",
  "slots": [
   {
    "id": "s27-1",
    "startsAt": "2026-11-27T10:00:00Z",
    "place": "Student union lounge",
    "booked": false
   },
   {
    "id": "s27-2",
    "startsAt": "2026-11-29T13:00:00Z",
    "place": "Student union lounge",
    "booked": false
   },
   {
    "id": "s27-3",
    "startsAt": "2026-11-26T08:00:00Z",
    "place": "Caf\u00e9 in building 7",
    "booked": false
   }
  ]
 },
 {
  "id": "l28",
  "bookId": "b28",
  "courseCode": "EN101G",
  "sellerId": "u-maja",
  "priceSek": 200,
  "condition": "Good",
  "description": "Spine slightly bent, all pages intact.",
  "createdAt": "2026-11-22T15:09:00Z",
  "status": "active",
  "slots": [
   {
    "id": "s28-1",
    "startsAt": "2026-11-28T11:00:00Z",
    "place": "Main entrance, building 1",
    "booked": true
   },
   {
    "id": "s28-2",
    "startsAt": "2026-11-30T14:00:00Z",
    "place": "Caf\u00e9 in building 7",
    "booked": false
   },
   {
    "id": "s28-3",
    "startsAt": "2026-11-27T09:00:00Z",
    "place": "Caf\u00e9 in building 7",
    "booked": false
   },
   {
    "id": "s28-4",
    "startsAt": "2026-11-29T12:00:00Z",
    "place": "Library entrance, Kristianstad campus",
    "booked": false
   }
  ]
 },
 {
  "id": "l29",
  "bookId": "b29",
  "courseCode": "EN101G",
  "sellerId": "u-ali",
  "priceSek": 100,
  "condition": "Fair",
  "description": "Includes my summary sheet.",
  "createdAt": "2026-11-21T16:16:00Z",
  "status": "active",
  "slots": [
   {
    "id": "s29-1",
    "startsAt": "2026-11-29T12:00:00Z",
    "place": "Library entrance, Kristianstad campus",
    "booked": false
   },
   {
    "id": "s29-2",
    "startsAt": "2026-11-26T15:00:00Z",
    "place": "Student union lounge",
    "booked": true
   }
  ]
 },
 {
  "id": "l30",
  "bookId": "b30",
  "courseCode": "RV101G",
  "sellerId": "u-maja",
  "priceSek": 300,
  "condition": "Like new",
  "description": "Pencil notes in margins, easy to erase.",
  "createdAt": "2026-11-20T17:23:00Z",
  "status": "active",
  "slots": [
   {
    "id": "s30-1",
    "startsAt": "2026-11-30T13:00:00Z",
    "place": "Main entrance, building 1",
    "booked": false
   },
   {
    "id": "s30-2",
    "startsAt": "2026-11-27T08:00:00Z",
    "place": "Main entrance, building 1",
    "booked": true
   }
  ]
 },
 {
  "id": "l31",
  "bookId": "b20",
  "courseCode": "PS120G",
  "sellerId": "u-lina",
  "priceSek": 80,
  "condition": "Like new",
  "description": "Spine slightly bent, all pages intact.",
  "createdAt": "2026-11-19T08:30:00Z",
  "status": "active",
  "slots": [
   {
    "id": "s31-1",
    "startsAt": "2026-11-26T14:00:00Z",
    "place": "Library entrance, Kristianstad campus",
    "booked": false
   }
  ]
 },
 {
  "id": "l32",
  "bookId": "b19",
  "courseCode": "PS101G",
  "sellerId": "u-sofia",
  "priceSek": null,
  "condition": "Good",
  "description": "Some highlighting in chapters 1-4.",
  "createdAt": "2026-11-18T09:37:00Z",
  "status": "active",
  "slots": [
   {
    "id": "s32-1",
    "startsAt": "2026-11-27T15:00:00Z",
    "place": "Caf\u00e9 in building 7",
    "booked": false
   },
   {
    "id": "s32-2",
    "startsAt": "2026-11-29T10:00:00Z",
    "place": "Main entrance, building 1",
    "booked": false
   },
   {
    "id": "s32-3",
    "startsAt": "2026-11-26T13:00:00Z",
    "place": "Bus stop outside campus",
    "booked": false
   }
  ]
 },
 {
  "id": "l33",
  "bookId": "b19",
  "courseCode": "PS101G",
  "sellerId": "u-sofia",
  "priceSek": null,
  "condition": "Fair",
  "description": "Some highlighting in chapters 1-4.",
  "createdAt": "2026-11-17T10:44:00Z",
  "status": "active",
  "slots": [
   {
    "id": "s33-1",
    "startsAt": "2026-11-28T08:00:00Z",
    "place": "Library entrance, Kristianstad campus",
    "booked": true
   },
   {
    "id": "s33-2",
    "startsAt": "2026-11-30T11:00:00Z",
    "place": "Library entrance, Kristianstad campus",
    "booked": false
   },
   {
    "id": "s33-3",
    "startsAt": "2026-11-27T14:00:00Z",
    "place": "Main entrance, building 1",
    "booked": true
   },
   {
    "id": "s33-4",
    "startsAt": "2026-11-29T09:00:00Z",
    "place": "Caf\u00e9 in building 7",
    "booked": true
   }
  ]
 },
 {
  "id": "l34",
  "bookId": "b20",
  "courseCode": "PE150G",
  "sellerId": "u-maja",
  "priceSek": 50,
  "condition": "Good",
  "description": "No markings, kept in a cover.",
  "createdAt": "2026-11-16T11:51:00Z",
  "status": "active",
  "slots": [
   {
    "id": "s34-1",
    "startsAt": "2026-11-29T09:00:00Z",
    "place": "Bus stop outside campus",
    "booked": true
   },
   {
    "id": "s34-2",
    "startsAt": "2026-11-26T12:00:00Z",
    "place": "Bus stop outside campus",
    "booked": false
   },
   {
    "id": "s34-3",
    "startsAt": "2026-11-28T15:00:00Z",
    "place": "Library entrance, Kristianstad campus",
    "booked": false
   }
  ]
 },
 {
  "id": "l35",
  "bookId": "b19",
  "courseCode": "PS101G",
  "sellerId": "u-erik",
  "priceSek": 50,
  "condition": "Like new",
  "description": "Cover a bit worn.",
  "createdAt": "2026-11-15T12:58:00Z",
  "status": "active",
  "slots": [
   {
    "id": "s35-1",
    "startsAt": "2026-11-30T10:00:00Z",
    "place": "Student union lounge",
    "booked": false
   },
   {
    "id": "s35-2",
    "startsAt": "2026-11-27T13:00:00Z",
    "place": "Caf\u00e9 in building 7",
    "booked": true
   },
   {
    "id": "s35-3",
    "startsAt": "2026-11-29T08:00:00Z",
    "place": "Library entrance, Kristianstad campus",
    "booked": false
   }
  ]
 },
 {
  "id": "l36",
  "bookId": "b8",
  "courseCode": "MA123G",
  "sellerId": "u-erik",
  "priceSek": 150,
  "condition": "Good",
  "description": "No markings, kept in a cover.",
  "createdAt": "2026-11-14T13:05:00Z",
  "status": "active",
  "slots": [
   {
    "id": "s36-1",
    "startsAt": "2026-11-26T11:00:00Z",
    "place": "Caf\u00e9 in building 7",
    "booked": false
   },
   {
    "id": "s36-2",
    "startsAt": "2026-11-28T14:00:00Z",
    "place": "Library entrance, Kristianstad campus",
    "booked": false
   },
   {
    "id": "s36-3",
    "startsAt": "2026-11-30T09:00:00Z",
    "place": "Student union lounge",
    "booked": false
   },
   {
    "id": "s36-4",
    "startsAt": "2026-11-27T12:00:00Z",
    "place": "Bus stop outside campus",
    "booked": false
   }
  ]
 },
 {
  "id": "l37",
  "bookId": "b20",
  "courseCode": "PE150G",
  "sellerId": "u-sofia",
  "priceSek": null,
  "condition": "Worn",
  "description": "Cover a bit worn.",
  "createdAt": "2026-11-13T14:12:00Z",
  "status": "active",
  "slots": [
   {
    "id": "s37-1",
    "startsAt": "2026-11-27T12:00:00Z",
    "place": "Main entrance, building 1",
    "booked": false
   },
   {
    "id": "s37-2",
    "startsAt": "2026-11-29T15:00:00Z",
    "place": "Caf\u00e9 in building 7",
    "booked": true
   },
   {
    "id": "s37-3",
    "startsAt": "2026-11-26T10:00:00Z",
    "place": "Main entrance, building 1",
    "booked": false
   },
   {
    "id": "s37-4",
    "startsAt": "2026-11-28T13:00:00Z",
    "place": "Library entrance, Kristianstad campus",
    "booked": true
   }
  ]
 },
 {
  "id": "l38",
  "bookId": "b19",
  "courseCode": "PS101G",
  "sellerId": "u-lina",
  "priceSek": 300,
  "condition": "Like new",
  "description": "Spine slightly bent, all pages intact.",
  "createdAt": "2026-11-12T15:19:00Z",
  "status": "active",
  "slots": [
   {
    "id": "s38-1",
    "startsAt": "2026-11-28T13:00:00Z",
    "place": "Student union lounge",
    "booked": true
   }
  ]
 },
 {
  "id": "l39",
  "bookId": "b20",
  "courseCode": "PS120G",
  "sellerId": "u-jonas",
  "priceSek": 50,
  "condition": "Good",
  "description": "Pencil notes in margins, easy to erase.",
  "createdAt": "2026-11-11T16:26:00Z",
  "status": "active",
  "slots": [
   {
    "id": "s39-1",
    "startsAt": "2026-11-29T14:00:00Z",
    "place": "Library entrance, Kristianstad campus",
    "booked": false
   },
   {
    "id": "s39-2",
    "startsAt": "2026-11-26T09:00:00Z",
    "place": "Main entrance, building 1",
    "booked": true
   }
  ]
 },
 {
  "id": "l40",
  "bookId": "b5",
  "courseCode": "DA210G",
  "sellerId": "u-erik",
  "priceSek": 100,
  "condition": "Fair",
  "description": "Includes my summary sheet.",
  "createdAt": "2026-11-10T17:33:00Z",
  "status": "active",
  "slots": [
   {
    "id": "s40-1",
    "startsAt": "2026-11-30T15:00:00Z",
    "place": "Bus stop outside campus",
    "booked": false
   },
   {
    "id": "s40-2",
    "startsAt": "2026-11-27T10:00:00Z",
    "place": "Library entrance, Kristianstad campus",
    "booked": true
   }
  ]
 }
];

export const bookings: Booking[] = [
 {
  "id": "bk1",
  "listingId": "l5",
  "slotId": "s5-1",
  "buyerId": "u-anna",
  "status": "confirmed",
  "messages": [
   {
    "id": "m1",
    "fromId": "u-anna",
    "body": "Hi! Is the book still in good shape?",
    "sentAt": "2026-11-24T09:12:00Z"
   },
   {
    "id": "m2",
    "fromId": "u-maja",
    "body": "Yes, only a few pencil notes. See you at the slot!",
    "sentAt": "2026-11-24T10:01:00Z"
   }
  ]
 },
 {
  "id": "bk2",
  "listingId": "l9",
  "slotId": "s9-1",
  "buyerId": "u-anna",
  "status": "pending",
  "messages": []
 },
 {
  "id": "bk3",
  "listingId": "l3",
  "slotId": "s3-1",
  "buyerId": "u-omar",
  "status": "confirmed",
  "messages": [
   {
    "id": "m3",
    "fromId": "u-omar",
    "body": "Can I pay with Swish when we meet?",
    "sentAt": "2026-11-24T15:30:00Z"
   },
   {
    "id": "m4",
    "fromId": "u-anna",
    "body": "Sure, cash or Swish in person is fine.",
    "sentAt": "2026-11-24T16:05:00Z"
   }
  ]
 },
 {
  "id": "bk4",
  "listingId": "l12",
  "slotId": "s12-1",
  "buyerId": "u-sofia",
  "status": "confirmed",
  "messages": []
 }
];

export const blockedUserIds: string[] = ["u-jonas"];
