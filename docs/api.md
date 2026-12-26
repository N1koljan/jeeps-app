# JeePS API

Base address: `http://localhost:8080`. Requests and responses are JSON. The examples are real responses from the automated tests, shortened where noted.

Route data comes from OpenStreetMap: [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright). Show this credit wherever route data is shown.

## General

### Signing in
Send the token from sign up or sign in as `Authorization: Bearer <token>`. It is valid for 24 hours.

The token belongs to the account, not to its email: after an email change it keeps working, and it never opens another account.

A token that is invalid, expired, for an unknown user or for a deactivated account counts as signed out: public endpoints answer as usual, protected ones answer 403. Tokens from before this version, which held an email, also count as signed out: sign in again.

### Errors
Every error has the same body. `message` repeats `error`. `fields` is there only for invalid fields.

```json
{
  "error": "Email must be valid. Password must be at least 6 characters. Username must be between 3 and 50 characters",
  "message": "Email must be valid. Password must be at least 6 characters. Username must be between 3 and 50 characters",
  "fields": {
    "email": "Email must be valid",
    "password": "Password must be at least 6 characters",
    "username": "Username must be between 3 and 50 characters"
  }
}
```

| Status | When |
| --- | --- |
| 400 | Invalid or missing input, duplicate, wrong sign-in details |
| 403 | Not signed in (`Please sign in`), or someone else's review |
| 404 | The route, review or address does not exist |
| 500 | `Something went wrong` |
| 503 | `The service is not available right now. Please try again later.` The token could not be checked, for example because the database is down. The user is still signed in: keep the token |

### Common values
| Field | Values |
| --- | --- |
| `reviewStatus` | `needs_review`, `imported` (from OpenStreetMap, no problem found, not checked by a person), `verified` (checked by a person; none yet). A variant or route has the weakest status of its parts. A variant with one direction needs review, unless it is a loop |
| `source` | `osm`, or `legacy` for the old stop list without positions or distances |
| `direction` | `outbound`, `inbound`, `loop` |
| `matchMethod` | How a stop got on the route: `osm_member` (OSM lists it), `inferred_from_path` (a mapped stop beside the path), `name_match` (old name found near the path), `legacy` |
| `vehicleType` | `traditional`, `modern` |

Distances are metres. `null` means unknown.

### Fares
Fares are **estimates** in pesos. `regular` is the base fare for the first 4 km, plus a rate for each km after that, rounded to the nearest 0.25. `discounted` (students, seniors, PWD) is 20% less, rounded again.

| | First 4 km | Each km after | Minimum | Minimum discounted |
| --- | --- | --- | --- | --- |
| Traditional | 14.00 | 2.00 | 14.00 | 11.25 |
| Modern | 17.00 | 2.40 | 17.00 | 13.50 |

The rates come from the database: the latest that has started, by the date in the Philippines. When a distance is unknown the exact fare is `null`. Then show `minimumFare` as "from", never as the fare.

## Routes (public)

### GET /api/routes
All routes, ordered by code, without stops.

```json
[
  {
    "id": 1,
    "routeCode": "01C",
    "routeName": "Private - Colon",
    "area": "Central Area",
    "vehicleType": "traditional",
    "schedule": "5:00 AM - 9:00 PM",
    "travelTime": "20-25 minutes",
    "scheduleVerified": false,
    "variantCount": 1,
    "minDistanceM": 3515,
    "maxDistanceM": 3910,
    "minimumFare": {
      "regular": 14,
      "discounted": 11.25,
      "estimated": true
    },
    "source": "osm",
    "reviewStatus": "needs_review",
    "rating": null,
    "reviewCount": 0
  }
]
```

Shortened to one route.

- `minDistanceM` and `maxDistanceM` are the shortest and longest direction with a known distance.
- `schedule` and `travelTime` come from the old list. `scheduleVerified` is `false`: label them as unverified.
- `rating` is the average of real reviews, `null` when there are none.

### GET /api/routes/popular
The 12 popular routes, in display order. Same items as above.

### GET /api/routes/search?query=
Routes whose code, name or area contains the text. Same items as above. At most 100 characters.

### GET /api/routes/suggestions?query=
Up to 5 routes for the search box, by code or name.

```json
[
  {
    "routeCode": "10F",
    "routeName": "Bulacao - Colon",
    "type": "route"
  },
  {
    "routeCode": "10H",
    "routeName": "Bulacao - SM",
    "type": "route"
  },
  {
    "routeCode": "10M",
    "routeName": "Bulacao - SM",
    "type": "route"
  }
]
```

### GET /api/routes/{code}
One route with its variants, directions and stops in riding order. Upper and lower case are the same. 404 when it does not exist. The old code `23-` is now `23`.

```json
{
  "id": 25,
  "routeCode": "10H",
  "routeName": "Bulacao - SM",
  "area": "South Area",
  "vehicleType": "traditional",
  "schedule": "5:00 AM - 9:30 PM",
  "travelTime": "20-25 minutes",
  "scheduleVerified": false,
  "variantCount": 1,
  "minDistanceM": 10714,
  "maxDistanceM": 10887,
  "minimumFare": {
    "regular": 14,
    "discounted": 11.25,
    "estimated": true
  },
  "source": "osm",
  "reviewStatus": "imported",
  "rating": null,
  "reviewCount": 0,
  "fareRate": {
    "baseFare": 14,
    "baseKm": 4,
    "ratePerKm": 2,
    "discountPercent": 20,
    "effectiveDate": "2026-09-28",
    "sourceUrl": "https://www.sunstar.com.ph/cebu/fare-hike-takes-effect-before-wage-increase"
  },
  "variants": [
    {
      "name": "Main",
      "reviewStatus": "imported",
      "directions": [
        {
          "direction": "inbound",
          "from": "North Reclamation",
          "to": "Bulacao",
          "distanceM": 10887,
          "fullTripFare": {
            "regular": 27.75,
            "discounted": 22.25,
            "estimated": true
          },
          "source": "osm",
          "sourceReference": "relation/21267097 v1",
          "reviewStatus": "imported",
          "lastVerifiedAt": null,
          "stops": [
            {
              "order": 1,
              "name": "SM City Cebu PUJ Terminal",
              "latitude": 10.3105862,
              "longitude": 123.9180581,
              "distanceFromStartM": 0,
              "streetName": null,
              "matchMethod": "osm_member"
            },
            {
              "order": 2,
              "name": "G Mall of Cebu",
              "latitude": 10.309408,
              "longitude": 123.9127658,
              "distanceFromStartM": 752,
              "streetName": "A. Soriano Jr. Avenue",
              "matchMethod": "osm_member"
            }
          ]
        }
      ]
    }
  ],
  "attribution": "© OpenStreetMap contributors, https://www.openstreetmap.org/copyright"
}
```

Shortened: the outbound direction and most stops are left out.

- `streetName` is the road the route uses at that stop.
- `fullTripFare` is for the whole direction; `null` when the distance is unknown.
- `lastVerifiedAt` stays `null` until a person has checked the route.
- The same stop can appear twice in a direction.

### GET /api/routes/direct?from=&to=
Rides from one place to another without a transfer. Both are required, at most 100 characters.

```json
{
  "outcome": "rides_found",
  "message": "2 direct rides found.",
  "rides": [
    {
      "routeCode": "10M",
      "routeName": "Bulacao - SM",
      "vehicleType": "traditional",
      "variant": "Main",
      "direction": "inbound",
      "directionFrom": "SM City Cebu",
      "directionTo": "Bulacao",
      "board": {
        "name": "SM City Cebu",
        "matchedBy": "terminal",
        "matchedText": "SM City Cebu",
        "exact": true,
        "stopOrder": null,
        "streetName": null,
        "latitude": null,
        "longitude": null,
        "matchMethod": null
      },
      "dropOff": {
        "name": "CIT",
        "matchedBy": "alias",
        "matchedText": "CIT-U",
        "exact": true,
        "stopOrder": 20,
        "streetName": "Natalio Bacalso Avenue",
        "latitude": 10.2942774,
        "longitude": 123.8818749,
        "matchMethod": "osm_member"
      },
      "exact": true,
      "distanceM": 6125,
      "estimatedFare": {
        "regular": 18.25,
        "discounted": 14.5,
        "estimated": true
      },
      "minimumFare": {
        "regular": 14,
        "discounted": 11.25,
        "estimated": true
      },
      "source": "osm",
      "reviewStatus": "imported"
    },
    {
      "routeCode": "10H",
      "routeName": "Bulacao - SM",
      "vehicleType": "traditional",
      "variant": "Main",
      "direction": "inbound",
      "directionFrom": "North Reclamation",
      "directionTo": "Bulacao",
      "board": {
        "name": "SM City Cebu PUJ Terminal",
        "matchedBy": "stop",
        "matchedText": "SM City Cebu PUJ Terminal",
        "exact": false,
        "stopOrder": 1,
        "streetName": null,
        "latitude": 10.3105862,
        "longitude": 123.9180581,
        "matchMethod": "osm_member"
      },
      "dropOff": {
        "name": "CIT",
        "matchedBy": "alias",
        "matchedText": "CIT-U",
        "exact": true,
        "stopOrder": 20,
        "streetName": "Natalio Bacalso Avenue",
        "latitude": 10.2942774,
        "longitude": 123.8818749,
        "matchMethod": "osm_member"
      },
      "exact": false,
      "distanceM": 6377,
      "estimatedFare": {
        "regular": 18.75,
        "discounted": 15,
        "estimated": true
      },
      "minimumFare": {
        "regular": 14,
        "discounted": 11.25,
        "estimated": true
      },
      "source": "osm",
      "reviewStatus": "imported"
    }
  ],
  "fromSuggestions": [],
  "toSuggestions": [],
  "attribution": "© OpenStreetMap contributors, https://www.openstreetmap.org/copyright"
}
```

Shown for `from=SM City Cebu&to=CIT-U`.

**What is searched:** stop names, their aliases, street names and terminals. A street means the stops where the route uses that street. A terminal counts only for boarding where a direction starts and for getting off where it ends.

**How names are compared**
- Case, accents, punctuation and spaces do not matter: `CIT-U` equals `citu`. Short forms are equal: `St` and `Street`, `Ave` and `Avenue`, and similar.
- A partial match needs whole words in a row: `Colon` finds "Metro Colon" but not "Colonnade Mall".
- Every match counts. In each direction an exact match is preferred over a partial one, then the shorter ride: by metres when both distances are known, else by number of stops. Boarding always comes before getting off. A ride never continues past the end of a direction, also on a loop.
- There is one result per direction: rides where both places match exactly first, then partial ones, each by distance (unknown last).

**Matched places**
- `matchedBy` is `stop`, `alias`, `street` or `terminal`; `matchedText` is what matched.
- For a terminal, `name` is the terminal and the stop fields are `null`. The distance then counts from the start, or to the end, of the direction.

**`outcome`**

| Value | Meaning |
| --- | --- |
| `rides_found` | See `rides` |
| `no_direct_ride` | Both places are known, but no direction links them. Also when a terminal is only the start of a direction and the user wants to get off there, or the other way round |
| `choose_place` | A place is unknown or too vague. Nothing is guessed; let the user pick from `fromSuggestions` or `toSuggestions`. They can be empty |

A place is too vague when:
- it has fewer than 3 letters or digits (`SM`)
- it has only general words such as "Cebu City" or "school", and is not exactly the name of a place
- it fits more than 8 different places and is not exactly the name of one (`Gaisano`)

```json
{
  "outcome": "choose_place",
  "message": "We could not tell which place you mean by \"Gaisano\".",
  "rides": [],
  "fromSuggestions": [
    {
      "name": "Gaisano Main",
      "type": "stop",
      "matchedText": "Gaisano Main"
    },
    {
      "name": "Gaisano Mactan",
      "type": "stop",
      "matchedText": "Gaisano Mactan"
    },
    {
      "name": "Gaisano Savemart",
      "type": "stop",
      "matchedText": "Gaisano Savemart"
    }
  ],
  "toSuggestions": [],
  "attribution": "© OpenStreetMap contributors, https://www.openstreetmap.org/copyright"
}
```

Shown for `from=Gaisano&to=CIT-U`, with 3 of 10 suggestions.

400: `Missing parameter: to`, `Enter both places`, `Choose two different places`, `Use at most 100 characters`.

## Stops (public)

### GET /api/stops?query=
Up to 10 place suggestions while typing: exact names first, then whole words, then the start of a word. `type` is `stop`, `street` or `terminal`.

```json
[
  {
    "name": "Colon",
    "type": "terminal",
    "matchedText": "Colon"
  },
  {
    "name": "Metro Colon",
    "type": "stop",
    "matchedText": "Metro Colon"
  },
  {
    "name": "PSBank Colon",
    "type": "stop",
    "matchedText": "PSBank Colon"
  },
  {
    "name": "Colon Obelisk",
    "type": "stop",
    "matchedText": "Colon Obelisk"
  }
]
```

Shortened to 4.

## Accounts

Emails ignore case and surrounding spaces, and are stored in lower case.

### POST /api/auth/signup (public)
Body: `username` (3 to 50 characters), `email` (at most 100), `password` (at least 6, at most 72 bytes).

```json
{
  "token": "<token>",
  "type": "Bearer",
  "id": 2,
  "username": "ana",
  "email": "ana@example.com"
}
```

400: `Email already exists`, `Username already exists`, `Password is too long`, or invalid fields.

### POST /api/auth/signin (public)
Body: `email`, `password`. The response is the same as for sign up. 400 `Invalid email or password` for a wrong password, an unknown email and a deactivated account.

### GET /api/auth/test (public)
Plain text: `Auth API is working!`

### GET /api/user/profile
```json
{
  "id": 9,
  "username": "ana",
  "email": "ana@example.com",
  "isActive": true,
  "createdAt": "2026-12-26T22:27:42.404342",
  "updatedAt": "2026-12-26T22:27:42.404342"
}
```

### PUT /api/user/profile
Body, all optional: `username`, `email`, and `currentPassword` with `newPassword`. The response is the new profile. The current token keeps working; after an email change, sign in with the new email. 400: `Email already exists`, `Username already exists`, `Current password is incorrect`.

### DELETE /api/user/account
Deactivates the account. Nothing is deleted. Its tokens stop working at once.

```json
{
  "message": "Account deactivated successfully"
}
```

### POST /api/user/logout
`{"message": "Logged out successfully"}`. The client must delete its token; the server keeps no sessions.

## Favorites (signed in)

### GET /api/favorites
Newest first. Name, distances and fare are the current ones of the route.

```json
[
  {
    "id": 2,
    "routeCode": "08F",
    "routeName": "Alumnos - SM",
    "area": "Central Area",
    "minDistanceM": null,
    "maxDistanceM": null,
    "minimumFare": {
      "regular": 14,
      "discounted": 11.25,
      "estimated": true
    },
    "reviewStatus": "needs_review",
    "createdAt": "2026-12-26T22:27:51.745441"
  },
  {
    "id": 1,
    "routeCode": "10H",
    "routeName": "Bulacao - SM",
    "area": "South Area",
    "minDistanceM": 10714,
    "maxDistanceM": 10887,
    "minimumFare": {
      "regular": 14,
      "discounted": 11.25,
      "estimated": true
    },
    "reviewStatus": "imported",
    "createdAt": "2026-12-26T22:27:51.687199"
  }
]
```

### POST /api/favorites
Body: `{"routeCode": "10H"}`. Other fields are ignored. The response is the new favorite, as in the list. 404 `Route not found`; 400 `Route already in favorites`.

### DELETE /api/favorites/{routeCode}
```json
{
  "message": "Removed from favorites successfully"
}
```

400 `Route not in favorites`.

### GET /api/favorites/check/{routeCode}
```json
{
  "isFavorited": true
}
```

## Reviews

### GET /api/reviews/{routeCode} (public)
Newest first.

```json
{
  "reviews": [
    {
      "id": 2,
      "routeCode": "10H",
      "routeName": "Bulacao - SM",
      "userId": 17,
      "userName": "ben",
      "rating": 4,
      "comment": "Good but crowded",
      "createdAt": "2026-12-26T22:27:52.614247",
      "updatedAt": "2026-12-26T22:27:52.614247"
    },
    {
      "id": 1,
      "routeCode": "10H",
      "routeName": "Bulacao - SM",
      "userId": 16,
      "userName": "ana",
      "rating": 5,
      "comment": "Quick ride to school",
      "createdAt": "2026-12-26T22:27:52.578073",
      "updatedAt": "2026-12-26T22:27:52.578073"
    }
  ],
  "success": true
}
```

### GET /api/reviews/{routeCode}/rating (public)
`averageRating` is `null` when there are no reviews.

```json
{
  "success": true,
  "averageRating": 4.5,
  "totalReviews": 2
}
```

### GET /api/reviews/user/my-reviews (signed in)
The user's own reviews, in the same form as above.

### POST /api/reviews (signed in)
Body: `routeCode`, `rating` (1 to 5), `comment` (10 to 1000 characters). Status 201. One review per user and route.

```json
{
  "success": true,
  "review": {
    "id": 1,
    "routeCode": "10H",
    "routeName": "Bulacao - SM",
    "userId": 16,
    "userName": "ana",
    "rating": 5,
    "comment": "Quick ride to school",
    "createdAt": "2026-12-26T22:27:52.578073",
    "updatedAt": "2026-12-26T22:27:52.578073"
  },
  "message": "Review added successfully"
}
```

400 `You have already reviewed this route`; 404 `Route not found`.

### PUT /api/reviews/{reviewId} (signed in)
Body: `rating`, `comment`. The response is like the one above, with `Review updated successfully` and status 200. 403 `You can only update your own reviews`; 404 `Review not found`.

### DELETE /api/reviews/{reviewId} (signed in)
```json
{
  "message": "Review deleted successfully",
  "success": true
}
```

403 `You can only delete your own reviews`; 404 `Review not found`.
