// Client copy of the aerial-map presets. Keep in sync with lib/aerial-presets.ts.
export const AERIAL_PRESETS = [
  {
    "id": "westmont",
    "query": "730 Columbus Ave, New York, NY 10025",
    "lat": 40.79855,
    "lon": -73.96142,
    "heading": 28,
    "pitch": -38,
    "property": {
      "name": "Westmont",
      "address": "730 Columbus Avenue, New York, NY 10025",
      "city": "New York",
      "state": "NY",
      "units": "163 units",
      "stories": "16 stories",
      "yearBuilt": "1986",
      "photo": "/images/aerial/westmont-closeup.jpg"
    },
    "landmarks": [
      {
        "name": "Natural History Museum",
        "kind": "landmark",
        "distanceMi": 0.8,
        "walkMin": 16,
        "photo": "/images/aerial/thumb-museum.jpg",
        "note": "Central Park West"
      },
      {
        "name": "Central Park",
        "kind": "park",
        "distanceMi": 0.2,
        "walkMin": 5,
        "photo": "/images/aerial/thumb-park.jpg",
        "note": "Great Lawn and 96th Street transverse"
      },
      {
        "name": "The Reservoir",
        "kind": "park",
        "distanceMi": 0.5,
        "walkMin": 10,
        "photo": "/images/aerial/thumb-reservoir.jpg",
        "note": "Jackie Kennedy Onassis Reservoir"
      },
      {
        "name": "Riverside Park",
        "kind": "park",
        "distanceMi": 0.5,
        "walkMin": 11,
        "photo": "/images/aerial/thumb-riverside.jpg",
        "note": "Hudson River promenade"
      }
    ],
    "transit": [
      {
        "name": "96 St",
        "line": "1 / 2 / 3",
        "color": "#ee352e",
        "walkMin": 3,
        "rides": [
          {
            "dest": "Times Sq",
            "min": 14
          },
          {
            "dest": "Wall St",
            "min": 28
          },
          {
            "dest": "Grand Central",
            "min": 18
          }
        ]
      },
      {
        "name": "96 St",
        "line": "B / C",
        "color": "#0039a6",
        "walkMin": 6,
        "rides": [
          {
            "dest": "Columbus Circle",
            "min": 8
          },
          {
            "dest": "Midtown 50 St",
            "min": 12
          }
        ]
      },
      {
        "name": "96 St / 2 Av",
        "line": "Q",
        "color": "#fccc0a",
        "walkMin": 14,
        "rides": [
          {
            "dest": "Lexington / 63",
            "min": 6
          },
          {
            "dest": "Union Sq",
            "min": 18
          }
        ]
      }
    ],
    "employers": [
      {
        "sector": "Education",
        "names": [
          "Columbia University",
          "Barnard College",
          "Bank Street College"
        ]
      },
      {
        "sector": "Healthcare",
        "names": [
          "Mount Sinai Morningside",
          "Mount Sinai West",
          "NewYork-Presbyterian"
        ]
      },
      {
        "sector": "Finance",
        "names": [
          "Midtown bank headquarters via 1/2/3",
          "Columbus Circle offices"
        ]
      }
    ],
    "groceries": [
      {
        "n": 1,
        "name": "Trader Joe's Columbus Ave",
        "walkMin": 4
      },
      {
        "n": 2,
        "name": "Westside Market 96th",
        "walkMin": 5
      },
      {
        "n": 3,
        "name": "Whole Foods Columbus Circle",
        "walkMin": 16
      },
      {
        "n": 4,
        "name": "Morton Williams Broadway",
        "walkMin": 7
      },
      {
        "n": 5,
        "name": "Garden of Eden 104th",
        "walkMin": 9
      }
    ],
    "scores": {
      "walk": 98,
      "transit": 100,
      "bike": 84,
      "walkLabel": "Walker's Paradise",
      "transitLabel": "Rider's Paradise",
      "bikeLabel": "Very Bikeable"
    },
    "narrative": "Westmont sits on Columbus Avenue at 96th Street, a short walk from the 1/2/3 and the B/C, with Central Park to the east and Riverside Park to the west.",
    "sources": {
      "imagery": "Google Photorealistic 3D Tiles when configured; otherwise an original oblique canvas. Print uses licensed oblique imagery when a Nearmap or EagleView key is set.",
      "transit": "Published weekday rush-hour schedules for the named agencies.",
      "parcel": "Municipal parcel and building records, including NYC PLUTO where the address is in New York City.",
      "osm": "OpenStreetMap contributors, Overpass API, and OSRM walk routing.",
      "walkscore": "Walk Score, Transit Score, and Bike Score. Attribution required."
    },
    "printImageryUrl": null,
    "liveTiles": false,
    "googleMapsKey": null
  },
  {
    "id": "ppm-copper-ridge",
    "query": "4455 E Copper Ridge Parkway, Mesa, AZ 85215",
    "lat": 33.4152,
    "lon": -111.6854,
    "heading": 42,
    "pitch": -36,
    "property": {
      "name": "Copper Ridge Commerce Center",
      "address": "4455 E Copper Ridge Parkway, Mesa, AZ 85215",
      "city": "Mesa",
      "state": "AZ",
      "units": "186,000 SF",
      "stories": "1 story",
      "yearBuilt": "2016",
      "photo": "/assets/bov-site.webp"
    },
    "landmarks": [
      {
        "name": "Red Mountain Park",
        "kind": "park",
        "distanceMi": 1.4,
        "walkMin": 28,
        "photo": "/assets/bov-site.webp",
        "note": "Regional trail and buttes"
      },
      {
        "name": "Phoenix-Mesa Gateway",
        "kind": "landmark",
        "distanceMi": 8.6,
        "walkMin": 0,
        "photo": "/assets/bov-cover.webp",
        "note": "Air cargo and passenger airport"
      },
      {
        "name": "Loop 202 / SR 24",
        "kind": "civic",
        "distanceMi": 0.7,
        "walkMin": 14,
        "photo": "/assets/bov-site.webp",
        "note": "Southeast Valley freight interchange"
      }
    ],
    "transit": [
      {
        "name": "Power Rd / McKellips",
        "line": "Valley Metro 40",
        "color": "#083d75",
        "walkMin": 11,
        "rides": [
          {
            "dest": "Downtown Mesa",
            "min": 22
          },
          {
            "dest": "Sky Harbor",
            "min": 48
          }
        ]
      },
      {
        "name": "Gilbert Rd park-and-ride",
        "line": "Valley Metro 45",
        "color": "#1a6b4a",
        "walkMin": 18,
        "rides": [
          {
            "dest": "Tempe",
            "min": 36
          },
          {
            "dest": "Downtown Phoenix",
            "min": 54
          }
        ]
      }
    ],
    "employers": [
      {
        "sector": "Logistics",
        "names": [
          "Gateway air cargo tenants",
          "Southeast Valley 3PL operators"
        ]
      },
      {
        "sector": "Advanced manufacturing",
        "names": [
          "Mesa Gateway industrial employers",
          "Phoenix East Valley suppliers"
        ]
      },
      {
        "sector": "Healthcare",
        "names": [
          "Banner Gateway Medical Center"
        ]
      }
    ],
    "groceries": [
      {
        "n": 1,
        "name": "Fry's Power Road",
        "walkMin": 12
      },
      {
        "n": 2,
        "name": "Walmart Supercenter Mesa",
        "walkMin": 14
      },
      {
        "n": 3,
        "name": "Sprouts Power Rd",
        "walkMin": 16
      },
      {
        "n": 4,
        "name": "Safeway McKellips",
        "walkMin": 18
      },
      {
        "n": 5,
        "name": "Costco Mesa",
        "walkMin": 22
      }
    ],
    "scores": {
      "walk": 38,
      "transit": 31,
      "bike": 44,
      "walkLabel": "Car-Dependent",
      "transitLabel": "Some Transit",
      "bikeLabel": "Somewhat Bikeable"
    },
    "narrative": "Copper Ridge Commerce Center sits in Mesa's Southeast Valley industrial belt, with Loop 202 access, Gateway airport cargo, and East Valley labor within a short drive.",
    "sources": {
      "imagery": "Google Photorealistic 3D Tiles when configured; otherwise an original oblique canvas. Print uses licensed oblique imagery when a Nearmap or EagleView key is set.",
      "transit": "Published weekday rush-hour schedules for the named agencies.",
      "parcel": "Municipal parcel and building records, including NYC PLUTO where the address is in New York City.",
      "osm": "OpenStreetMap contributors, Overpass API, and OSRM walk routing.",
      "walkscore": "Walk Score, Transit Score, and Bike Score. Attribution required."
    },
    "printImageryUrl": null,
    "liveTiles": false,
    "googleMapsKey": null
  },
  {
    "id": "D-241",
    "query": "1225 Harding Place, Charlotte, NC 28204",
    "lat": 35.2076,
    "lon": -80.8274,
    "heading": 34,
    "pitch": -37,
    "property": {
      "name": "Cedar Row Apartments",
      "address": "1225 Harding Place, Charlotte, NC 28204",
      "city": "Charlotte",
      "state": "NC",
      "units": "144 units",
      "stories": "3 stories",
      "yearBuilt": "1998",
      "photo": "/assets/bov-cover.webp"
    },
    "landmarks": [
      {
        "name": "Independence Park",
        "kind": "park",
        "distanceMi": 0.4,
        "walkMin": 8,
        "photo": "/assets/bov-site.webp",
        "note": "Midtown park and tennis"
      },
      {
        "name": "Little Sugar Creek Greenway",
        "kind": "park",
        "distanceMi": 0.5,
        "walkMin": 10,
        "photo": "/assets/bov-cover.webp",
        "note": "Paved urban trail"
      },
      {
        "name": "Novant Health Presbyterian",
        "kind": "landmark",
        "distanceMi": 0.9,
        "walkMin": 18,
        "photo": "/assets/bov-site.webp",
        "note": "Hospital campus"
      }
    ],
    "transit": [
      {
        "name": "Parkwood",
        "line": "LYNX Blue Line",
        "color": "#0072bc",
        "walkMin": 9,
        "rides": [
          {
            "dest": "Uptown Charlotte",
            "min": 8
          },
          {
            "dest": "South End",
            "min": 14
          },
          {
            "dest": "UNC Charlotte",
            "min": 28
          }
        ]
      },
      {
        "name": "Elizabeth Ave",
        "line": "CATS 9",
        "color": "#083d75",
        "walkMin": 6,
        "rides": [
          {
            "dest": "Trade / Tryon",
            "min": 12
          }
        ]
      }
    ],
    "employers": [
      {
        "sector": "Finance",
        "names": [
          "Bank of America",
          "Truist",
          "Ally Charlotte Center"
        ]
      },
      {
        "sector": "Healthcare",
        "names": [
          "Atrium Health",
          "Novant Health"
        ]
      },
      {
        "sector": "Tech",
        "names": [
          "Honeywell HQ",
          "Microsoft Charlotte"
        ]
      }
    ],
    "groceries": [
      {
        "n": 1,
        "name": "Harris Teeter Midtown",
        "walkMin": 7
      },
      {
        "n": 2,
        "name": "Publix Elizabeth",
        "walkMin": 11
      },
      {
        "n": 3,
        "name": "Whole Foods Metropolitan",
        "walkMin": 14
      },
      {
        "n": 4,
        "name": "Trader Joe's South End",
        "walkMin": 18
      },
      {
        "n": 5,
        "name": "Earth Fare Park Road",
        "walkMin": 16
      }
    ],
    "scores": {
      "walk": 74,
      "transit": 52,
      "bike": 61,
      "walkLabel": "Very Walkable",
      "transitLabel": "Good Transit",
      "bikeLabel": "Bikeable"
    },
    "narrative": "Cedar Row is in Charlotte's Elizabeth / Midtown pocket, with LYNX Blue Line access to Uptown and a short walk to Independence Park.",
    "sources": {
      "imagery": "Google Photorealistic 3D Tiles when configured; otherwise an original oblique canvas. Print uses licensed oblique imagery when a Nearmap or EagleView key is set.",
      "transit": "Published weekday rush-hour schedules for the named agencies.",
      "parcel": "Municipal parcel and building records, including NYC PLUTO where the address is in New York City.",
      "osm": "OpenStreetMap contributors, Overpass API, and OSRM walk routing.",
      "walkscore": "Walk Score, Transit Score, and Bike Score. Attribution required."
    },
    "printImageryUrl": null,
    "liveTiles": false,
    "googleMapsKey": null
  },
  {
    "id": "D-242",
    "query": "1930 W Rio Salado Pkwy, Mesa, AZ 85201",
    "lat": 33.4306,
    "lon": -111.8601,
    "heading": 50,
    "pitch": -36,
    "property": {
      "name": "Paloma Trade Center",
      "address": "1930 W Rio Salado Parkway, Mesa, AZ 85201",
      "city": "Mesa",
      "state": "AZ",
      "units": "118,000 SF",
      "stories": "1 story",
      "yearBuilt": "2004",
      "photo": "/assets/bov-site.webp"
    },
    "landmarks": [
      {
        "name": "Rio Salado Park",
        "kind": "park",
        "distanceMi": 0.6,
        "walkMin": 12,
        "photo": "/assets/bov-site.webp",
        "note": "Town lake and trail"
      },
      {
        "name": "Sloan Park",
        "kind": "landmark",
        "distanceMi": 1.1,
        "walkMin": 22,
        "photo": "/assets/bov-cover.webp",
        "note": "Cubs spring training"
      },
      {
        "name": "US 60 interchange",
        "kind": "civic",
        "distanceMi": 0.5,
        "walkMin": 10,
        "photo": "/assets/bov-site.webp",
        "note": "Regional truck route"
      }
    ],
    "transit": [
      {
        "name": "Sycamore / Main",
        "line": "Valley Metro Rail",
        "color": "#c4a35a",
        "walkMin": 16,
        "rides": [
          {
            "dest": "Downtown Mesa",
            "min": 8
          },
          {
            "dest": "Sky Harbor",
            "min": 28
          },
          {
            "dest": "Downtown Phoenix",
            "min": 42
          }
        ]
      },
      {
        "name": "Rio Salado / Dobson",
        "line": "Valley Metro 40",
        "color": "#083d75",
        "walkMin": 9,
        "rides": [
          {
            "dest": "Tempe",
            "min": 18
          }
        ]
      }
    ],
    "employers": [
      {
        "sector": "Logistics",
        "names": [
          "Mesa industrial tenants",
          "Tempe-Mesa distributors"
        ]
      },
      {
        "sector": "Aerospace",
        "names": [
          "Phoenix-Mesa Gateway suppliers"
        ]
      },
      {
        "sector": "Healthcare",
        "names": [
          "Banner Desert Medical Center"
        ]
      }
    ],
    "groceries": [
      {
        "n": 1,
        "name": "Fry's Dobson Ranch",
        "walkMin": 11
      },
      {
        "n": 2,
        "name": "Safeway Alma School",
        "walkMin": 13
      },
      {
        "n": 3,
        "name": "Walmart Mesa",
        "walkMin": 15
      },
      {
        "n": 4,
        "name": "Sprouts Mesa",
        "walkMin": 17
      },
      {
        "n": 5,
        "name": "Costco Mesa Riverview",
        "walkMin": 19
      }
    ],
    "scores": {
      "walk": 49,
      "transit": 44,
      "bike": 58,
      "walkLabel": "Somewhat Walkable",
      "transitLabel": "Some Transit",
      "bikeLabel": "Bikeable"
    },
    "narrative": "Paloma Trade Center sits on Rio Salado Parkway with US 60 access, Valley Metro rail to the north, and Mesa's central industrial labor pool.",
    "sources": {
      "imagery": "Google Photorealistic 3D Tiles when configured; otherwise an original oblique canvas. Print uses licensed oblique imagery when a Nearmap or EagleView key is set.",
      "transit": "Published weekday rush-hour schedules for the named agencies.",
      "parcel": "Municipal parcel and building records, including NYC PLUTO where the address is in New York City.",
      "osm": "OpenStreetMap contributors, Overpass API, and OSRM walk routing.",
      "walkscore": "Walk Score, Transit Score, and Bike Score. Attribution required."
    },
    "printImageryUrl": null,
    "liveTiles": false,
    "googleMapsKey": null
  },
  {
    "id": "D-244",
    "query": "3400 Empire Blvd SW, Atlanta, GA 30354",
    "lat": 33.6754,
    "lon": -84.4186,
    "heading": 22,
    "pitch": -36,
    "property": {
      "name": "Peachtree Commerce Park",
      "address": "3400 Empire Boulevard SW, Atlanta, GA 30354",
      "city": "Atlanta",
      "state": "GA",
      "units": "156,000 SF",
      "stories": "1 story",
      "yearBuilt": "1996",
      "photo": "/assets/bov-site.webp"
    },
    "landmarks": [
      {
        "name": "Southside Park",
        "kind": "park",
        "distanceMi": 1.2,
        "walkMin": 24,
        "photo": "/assets/bov-site.webp",
        "note": "Neighborhood park"
      },
      {
        "name": "Hartsfield-Jackson",
        "kind": "landmark",
        "distanceMi": 3.4,
        "walkMin": 0,
        "photo": "/assets/bov-cover.webp",
        "note": "World's busiest passenger airport"
      },
      {
        "name": "I-85 / I-285 interchange",
        "kind": "civic",
        "distanceMi": 1.6,
        "walkMin": 0,
        "photo": "/assets/bov-site.webp",
        "note": "South Atlanta freight crossroads"
      }
    ],
    "transit": [
      {
        "name": "East Point",
        "line": "MARTA Red / Gold",
        "color": "#d1202f",
        "walkMin": 18,
        "rides": [
          {
            "dest": "Five Points",
            "min": 16
          },
          {
            "dest": "Midtown",
            "min": 24
          },
          {
            "dest": "Airport",
            "min": 6
          }
        ]
      },
      {
        "name": "Camp Creek",
        "line": "MARTA 82",
        "color": "#083d75",
        "walkMin": 12,
        "rides": [
          {
            "dest": "College Park",
            "min": 14
          }
        ]
      }
    ],
    "employers": [
      {
        "sector": "Logistics",
        "names": [
          "Airport cargo operators",
          "South Atlanta 3PLs"
        ]
      },
      {
        "sector": "Aviation",
        "names": [
          "Delta Air Lines",
          "Hartsfield concessionaires"
        ]
      },
      {
        "sector": "Tech",
        "names": [
          "Atlanta airport corridor vendors"
        ]
      }
    ],
    "groceries": [
      {
        "n": 1,
        "name": "Kroger Camp Creek",
        "walkMin": 14
      },
      {
        "n": 2,
        "name": "Walmart East Point",
        "walkMin": 16
      },
      {
        "n": 3,
        "name": "Publix Camp Creek",
        "walkMin": 18
      },
      {
        "n": 4,
        "name": "Aldi East Point",
        "walkMin": 17
      },
      {
        "n": 5,
        "name": "Food Depot Atlanta",
        "walkMin": 15
      }
    ],
    "scores": {
      "walk": 36,
      "transit": 41,
      "bike": 33,
      "walkLabel": "Car-Dependent",
      "transitLabel": "Some Transit",
      "bikeLabel": "Somewhat Bikeable"
    },
    "narrative": "Peachtree Commerce Park is on Atlanta's south industrial belt, minutes from Hartsfield-Jackson cargo and MARTA rail at East Point.",
    "sources": {
      "imagery": "Google Photorealistic 3D Tiles when configured; otherwise an original oblique canvas. Print uses licensed oblique imagery when a Nearmap or EagleView key is set.",
      "transit": "Published weekday rush-hour schedules for the named agencies.",
      "parcel": "Municipal parcel and building records, including NYC PLUTO where the address is in New York City.",
      "osm": "OpenStreetMap contributors, Overpass API, and OSRM walk routing.",
      "walkscore": "Walk Score, Transit Score, and Bike Score. Attribution required."
    },
    "printImageryUrl": null,
    "liveTiles": false,
    "googleMapsKey": null
  },
  {
    "id": "D-243",
    "query": "1500 N Dale Mabry Hwy, Tampa, FL 33607",
    "lat": 27.9612,
    "lon": -82.5054,
    "heading": 18,
    "pitch": -37,
    "property": {
      "name": "Juneberry Flats",
      "address": "1500 N Dale Mabry Highway, Tampa, FL 33607",
      "city": "Tampa",
      "state": "FL",
      "units": "108 units",
      "stories": "3 stories",
      "yearBuilt": "1987",
      "photo": "/assets/bov-cover.webp"
    },
    "landmarks": [
      {
        "name": "Raymond James Stadium",
        "kind": "landmark",
        "distanceMi": 0.8,
        "walkMin": 16,
        "photo": "/assets/bov-cover.webp",
        "note": "NFL and event venue"
      },
      {
        "name": "Al Lopez Park",
        "kind": "park",
        "distanceMi": 0.7,
        "walkMin": 14,
        "photo": "/assets/bov-site.webp",
        "note": "Fields and lake trail"
      },
      {
        "name": "Tampa International",
        "kind": "landmark",
        "distanceMi": 2.1,
        "walkMin": 0,
        "photo": "/assets/bov-cover.webp",
        "note": "Regional airport"
      }
    ],
    "transit": [
      {
        "name": "Dale Mabry / Columbus",
        "line": "HART 36",
        "color": "#083d75",
        "walkMin": 4,
        "rides": [
          {
            "dest": "Downtown Tampa",
            "min": 18
          },
          {
            "dest": "WestShore",
            "min": 12
          }
        ]
      },
      {
        "name": "Tampa International",
        "line": "HART 30",
        "color": "#1a6b4a",
        "walkMin": 11,
        "rides": [
          {
            "dest": "Marion Transit Center",
            "min": 22
          }
        ]
      }
    ],
    "employers": [
      {
        "sector": "Finance",
        "names": [
          "Raymond James",
          "USAA Tampa",
          "Depository Trust vendors"
        ]
      },
      {
        "sector": "Healthcare",
        "names": [
          "Tampa General",
          "St. Joseph's Hospital"
        ]
      },
      {
        "sector": "Tech",
        "names": [
          "WestShore corporate tenants",
          "ConnectWise"
        ]
      }
    ],
    "groceries": [
      {
        "n": 1,
        "name": "Publix Dale Mabry",
        "walkMin": 6
      },
      {
        "n": 2,
        "name": "Walmart Neighborhood Market",
        "walkMin": 9
      },
      {
        "n": 3,
        "name": "Winn-Dixie Columbus",
        "walkMin": 11
      },
      {
        "n": 4,
        "name": "Trader Joe's WestShore",
        "walkMin": 14
      },
      {
        "n": 5,
        "name": "Whole Foods WestShore",
        "walkMin": 16
      }
    ],
    "scores": {
      "walk": 62,
      "transit": 41,
      "bike": 48,
      "walkLabel": "Somewhat Walkable",
      "transitLabel": "Some Transit",
      "bikeLabel": "Somewhat Bikeable"
    },
    "narrative": "Juneberry Flats sits on Dale Mabry north of WestShore, with airport access, HART bus service, and West Tampa employment nearby.",
    "sources": {
      "imagery": "Google Photorealistic 3D Tiles when configured; otherwise an original oblique canvas. Print uses licensed oblique imagery when a Nearmap or EagleView key is set.",
      "transit": "Published weekday rush-hour schedules for the named agencies.",
      "parcel": "Municipal parcel and building records, including NYC PLUTO where the address is in New York City.",
      "osm": "OpenStreetMap contributors, Overpass API, and OSRM walk routing.",
      "walkscore": "Walk Score, Transit Score, and Bike Score. Attribution required."
    },
    "printImageryUrl": null,
    "liveTiles": false,
    "googleMapsKey": null
  },
  {
    "id": "D-245",
    "query": "3003 NW Loop 410, San Antonio, TX 78230",
    "lat": 29.5168,
    "lon": -98.5564,
    "heading": 40,
    "pitch": -36,
    "property": {
      "name": "Mesa Verde Apartments",
      "address": "3003 NW Loop 410, San Antonio, TX 78230",
      "city": "San Antonio",
      "state": "TX",
      "units": "172 units",
      "stories": "3 stories",
      "yearBuilt": "1984",
      "photo": "/assets/bov-cover.webp"
    },
    "landmarks": [
      {
        "name": "Friedrich Wilderness Park",
        "kind": "park",
        "distanceMi": 2.4,
        "walkMin": 0,
        "photo": "/assets/bov-site.webp",
        "note": "Hill Country trails"
      },
      {
        "name": "South Texas Medical Center",
        "kind": "campus",
        "distanceMi": 1.1,
        "walkMin": 22,
        "photo": "/assets/bov-cover.webp",
        "note": "Hospital and research campus"
      },
      {
        "name": "The Rim / La Cantera",
        "kind": "landmark",
        "distanceMi": 2.8,
        "walkMin": 0,
        "photo": "/assets/bov-site.webp",
        "note": "North Side retail"
      }
    ],
    "transit": [
      {
        "name": "Medical Center Transit Center",
        "line": "VIA 534 / 522",
        "color": "#083d75",
        "walkMin": 14,
        "rides": [
          {
            "dest": "Downtown San Antonio",
            "min": 28
          },
          {
            "dest": "UTSA",
            "min": 18
          }
        ]
      },
      {
        "name": "Loop 410 / Fredericksburg",
        "line": "VIA 96",
        "color": "#1a6b4a",
        "walkMin": 8,
        "rides": [
          {
            "dest": "Crossroads",
            "min": 12
          }
        ]
      }
    ],
    "employers": [
      {
        "sector": "Healthcare",
        "names": [
          "South Texas Medical Center",
          "Methodist Hospital",
          "University Hospital"
        ]
      },
      {
        "sector": "Education",
        "names": [
          "UT Health San Antonio",
          "UTSA"
        ]
      },
      {
        "sector": "Finance",
        "names": [
          "USAA",
          "Frost Bank"
        ]
      }
    ],
    "groceries": [
      {
        "n": 1,
        "name": "H-E-B Loop 410",
        "walkMin": 8
      },
      {
        "n": 2,
        "name": "Trader Joe's Lincoln Heights",
        "walkMin": 12
      },
      {
        "n": 3,
        "name": "Whole Foods Lincoln Heights",
        "walkMin": 13
      },
      {
        "n": 4,
        "name": "Sprouts Medical Center",
        "walkMin": 11
      },
      {
        "n": 5,
        "name": "Walmart Supercenter",
        "walkMin": 15
      }
    ],
    "scores": {
      "walk": 51,
      "transit": 38,
      "bike": 42,
      "walkLabel": "Somewhat Walkable",
      "transitLabel": "Some Transit",
      "bikeLabel": "Somewhat Bikeable"
    },
    "narrative": "Mesa Verde sits on Loop 410 beside the South Texas Medical Center, the city's largest employment campus outside downtown.",
    "sources": {
      "imagery": "Google Photorealistic 3D Tiles when configured; otherwise an original oblique canvas. Print uses licensed oblique imagery when a Nearmap or EagleView key is set.",
      "transit": "Published weekday rush-hour schedules for the named agencies.",
      "parcel": "Municipal parcel and building records, including NYC PLUTO where the address is in New York City.",
      "osm": "OpenStreetMap contributors, Overpass API, and OSRM walk routing.",
      "walkscore": "Walk Score, Transit Score, and Bike Score. Attribution required."
    },
    "printImageryUrl": null,
    "liveTiles": false,
    "googleMapsKey": null
  },
  {
    "id": "D-246",
    "query": "5540 Centerview Dr, Raleigh, NC 27606",
    "lat": 35.7614,
    "lon": -78.7042,
    "heading": 30,
    "pitch": -36,
    "property": {
      "name": "Copperfield Logistics",
      "address": "5540 Centerview Drive, Raleigh, NC 27606",
      "city": "Raleigh",
      "state": "NC",
      "units": "92,000 SF",
      "stories": "1 story",
      "yearBuilt": "2001",
      "photo": "/assets/bov-site.webp"
    },
    "landmarks": [
      {
        "name": "Lake Johnson Park",
        "kind": "park",
        "distanceMi": 1.3,
        "walkMin": 26,
        "photo": "/assets/bov-site.webp",
        "note": "Lake loop and trails"
      },
      {
        "name": "NC State Centennial Campus",
        "kind": "campus",
        "distanceMi": 2,
        "walkMin": 0,
        "photo": "/assets/bov-cover.webp",
        "note": "Research campus"
      },
      {
        "name": "I-40 / I-440",
        "kind": "civic",
        "distanceMi": 0.8,
        "walkMin": 16,
        "photo": "/assets/bov-site.webp",
        "note": "West Raleigh interchange"
      }
    ],
    "transit": [
      {
        "name": "Centerview / Western",
        "line": "GoRaleigh 11",
        "color": "#083d75",
        "walkMin": 7,
        "rides": [
          {
            "dest": "Downtown Raleigh",
            "min": 24
          },
          {
            "dest": "NC State",
            "min": 16
          }
        ]
      },
      {
        "name": "Cary Depot",
        "line": "GoTriangle / Amtrak",
        "color": "#1a6b4a",
        "walkMin": 22,
        "rides": [
          {
            "dest": "Durham",
            "min": 28
          }
        ]
      }
    ],
    "employers": [
      {
        "sector": "Tech",
        "names": [
          "Red Hat",
          "Citrix Raleigh",
          "Centennial Campus tenants"
        ]
      },
      {
        "sector": "Education",
        "names": [
          "NC State University"
        ]
      },
      {
        "sector": "Healthcare",
        "names": [
          "UNC Rex Hospital"
        ]
      }
    ],
    "groceries": [
      {
        "n": 1,
        "name": "Harris Teeter Western Blvd",
        "walkMin": 10
      },
      {
        "n": 2,
        "name": "Food Lion Avent Ferry",
        "walkMin": 12
      },
      {
        "n": 3,
        "name": "Trader Joe's Cameron Village",
        "walkMin": 16
      },
      {
        "n": 4,
        "name": "Whole Foods Raleigh",
        "walkMin": 18
      },
      {
        "n": 5,
        "name": "Walmart Supercenter",
        "walkMin": 14
      }
    ],
    "scores": {
      "walk": 41,
      "transit": 33,
      "bike": 46,
      "walkLabel": "Car-Dependent",
      "transitLabel": "Some Transit",
      "bikeLabel": "Somewhat Bikeable"
    },
    "narrative": "Copperfield Logistics sits in west Raleigh with I-40 access, NC State research employment, and GoRaleigh service toward downtown.",
    "sources": {
      "imagery": "Google Photorealistic 3D Tiles when configured; otherwise an original oblique canvas. Print uses licensed oblique imagery when a Nearmap or EagleView key is set.",
      "transit": "Published weekday rush-hour schedules for the named agencies.",
      "parcel": "Municipal parcel and building records, including NYC PLUTO where the address is in New York City.",
      "osm": "OpenStreetMap contributors, Overpass API, and OSRM walk routing.",
      "walkscore": "Walk Score, Transit Score, and Bike Score. Attribution required."
    },
    "printImageryUrl": null,
    "liveTiles": false,
    "googleMapsKey": null
  },
  {
    "id": "D-247",
    "query": "5401 S Kirkman Rd, Orlando, FL 32819",
    "lat": 28.4716,
    "lon": -81.4618,
    "heading": 16,
    "pitch": -37,
    "property": {
      "name": "Magnolia Court",
      "address": "5401 S Kirkman Road, Orlando, FL 32819",
      "city": "Orlando",
      "state": "FL",
      "units": "96 units",
      "stories": "2 stories",
      "yearBuilt": "1986",
      "photo": "/assets/bov-cover.webp"
    },
    "landmarks": [
      {
        "name": "Bill Frederick Park",
        "kind": "park",
        "distanceMi": 1.6,
        "walkMin": 0,
        "photo": "/assets/bov-site.webp",
        "note": "Turkey Lake trails"
      },
      {
        "name": "Universal Orlando",
        "kind": "landmark",
        "distanceMi": 2.2,
        "walkMin": 0,
        "photo": "/assets/bov-cover.webp",
        "note": "Resort employment center"
      },
      {
        "name": "Mall at Millenia",
        "kind": "landmark",
        "distanceMi": 1.4,
        "walkMin": 28,
        "photo": "/assets/bov-site.webp",
        "note": "Regional retail"
      }
    ],
    "transit": [
      {
        "name": "Kirkman / Conroy",
        "line": "LYNX 8 / 42",
        "color": "#083d75",
        "walkMin": 5,
        "rides": [
          {
            "dest": "Downtown Orlando",
            "min": 32
          },
          {
            "dest": "International Drive",
            "min": 12
          }
        ]
      },
      {
        "name": "Sand Lake SunRail",
        "line": "SunRail",
        "color": "#1a6b4a",
        "walkMin": 24,
        "rides": [
          {
            "dest": "Church Street",
            "min": 18
          },
          {
            "dest": "Kissimmee",
            "min": 16
          }
        ]
      }
    ],
    "employers": [
      {
        "sector": "Hospitality",
        "names": [
          "Universal Orlando",
          "International Drive resorts"
        ]
      },
      {
        "sector": "Healthcare",
        "names": [
          "Orlando Health",
          "AdventHealth"
        ]
      },
      {
        "sector": "Tech",
        "names": [
          "Lockheed Martin Orlando",
          "Siemens"
        ]
      }
    ],
    "groceries": [
      {
        "n": 1,
        "name": "Publix Millenia",
        "walkMin": 12
      },
      {
        "n": 2,
        "name": "Walmart Kirkman",
        "walkMin": 9
      },
      {
        "n": 3,
        "name": "Trader Joe's Millenia",
        "walkMin": 14
      },
      {
        "n": 4,
        "name": "Whole Foods Millenia",
        "walkMin": 15
      },
      {
        "n": 5,
        "name": "Aldi Metrowest",
        "walkMin": 16
      }
    ],
    "scores": {
      "walk": 47,
      "transit": 36,
      "bike": 44,
      "walkLabel": "Somewhat Walkable",
      "transitLabel": "Some Transit",
      "bikeLabel": "Somewhat Bikeable"
    },
    "narrative": "Magnolia Court is on Kirkman Road between Millenia and International Drive, with resort employment and LYNX service toward downtown Orlando.",
    "sources": {
      "imagery": "Google Photorealistic 3D Tiles when configured; otherwise an original oblique canvas. Print uses licensed oblique imagery when a Nearmap or EagleView key is set.",
      "transit": "Published weekday rush-hour schedules for the named agencies.",
      "parcel": "Municipal parcel and building records, including NYC PLUTO where the address is in New York City.",
      "osm": "OpenStreetMap contributors, Overpass API, and OSRM walk routing.",
      "walkscore": "Walk Score, Transit Score, and Bike Score. Attribution required."
    },
    "printImageryUrl": null,
    "liveTiles": false,
    "googleMapsKey": null
  }
];

export const DEAL_ADDRESSES = {
  "D-241": "1225 Harding Place, Charlotte, NC 28204",
  "D-242": "1930 W Rio Salado Parkway, Mesa, AZ 85201",
  "D-244": "3400 Empire Boulevard SW, Atlanta, GA 30354",
  "D-243": "1500 N Dale Mabry Highway, Tampa, FL 33607",
  "D-245": "3003 NW Loop 410, San Antonio, TX 78230",
  "D-246": "5540 Centerview Drive, Raleigh, NC 27606",
  "D-247": "5401 S Kirkman Road, Orlando, FL 32819"
};

export function findPreset(query) {
  const q = String(query || "").trim().toLowerCase();
  if (!q) return undefined;
  const exact = AERIAL_PRESETS.find(p =>
    p.id.toLowerCase() === q ||
    p.query.toLowerCase() === q ||
    p.property.address.toLowerCase() === q ||
    p.property.name.toLowerCase() === q
  );
  if (exact) return exact;
  if (q.includes("730 columbus") || q.includes("westmont")) return AERIAL_PRESETS.find(p => p.id === "westmont");
  if (q.includes("copper ridge")) return AERIAL_PRESETS.find(p => p.id === "ppm-copper-ridge");
  return AERIAL_PRESETS.find(p =>
    p.query.toLowerCase().includes(q) ||
    p.property.address.toLowerCase().includes(q) ||
    (q.includes(p.property.city.toLowerCase()) && q.includes(p.property.name.toLowerCase().split(" ")[0]))
  );
}

export function presetForDeal(id) {
  return AERIAL_PRESETS.find(p => p.id === id) || findPreset(DEAL_ADDRESSES[id] || "");
}
