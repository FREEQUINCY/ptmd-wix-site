// Runtime identity bindings from native Wix page and Live CMS readbacks. No consumer hosts.
export const targets = Object.freeze({
  "book": {
    "kind": "wix-page",
    "pageId": "lx5iw",
    "title": "Book Online",
    "expectedPath": "/book-online"
  },
  "tesla": {
    "kind": "wix-page",
    "pageId": "vajex",
    "title": "Tesla-Safe Signature Detail",
    "expectedPath": "/tesla-safe-signature-detail"
  },
  "mold": {
    "kind": "wix-page",
    "pageId": "xcupv",
    "title": "Vehicle Mold",
    "expectedPath": "/vehiclemoldremoval"
  },
  "car": {
    "kind": "cms-item",
    "itemId": "59eb74f8-ad50-450d-b7bc-dfb6efa7ffda",
    "expectedPath": "/Services/car-detailing"
  },
  "ceramic": {
    "kind": "cms-item",
    "itemId": "c327237e-4347-447f-a783-35a95e0b705c",
    "expectedPath": "/Services/ceramic-coating-summary"
  },
  "boat": {
    "kind": "cms-item",
    "itemId": "ae9577bb-590c-4045-9e07-31f6a380c1bb",
    "expectedPath": "/Services/boat-detailing"
  },
  "rv": {
    "kind": "cms-item",
    "itemId": "7389573c-ccd0-4937-8cba-306244675ae1",
    "expectedPath": "/Services/rv-detailing"
  },
  "tractor": {
    "kind": "cms-item",
    "itemId": "72675c1e-3920-40a5-95c7-04d8d704da21",
    "expectedPath": "/Services/truck-wash-detailing"
  },
  "fleet": {
    "kind": "cms-item",
    "itemId": "00d23724-734e-4f3d-bdf7-79c4633a2f36",
    "expectedPath": "/Services/fleet-detailing"
  },
  "aircraft": {
    "kind": "cms-item",
    "itemId": "110dc6b2-583a-4f43-a206-4a5e6057e50d",
    "expectedPath": "/Services/aircraft-detailing"
  },
  "collection": {
    "kind": "cms-item",
    "itemId": "0d0f809d-0d75-42b7-b4ef-26ffc91ce480",
    "expectedPath": "/Services/private-collection-detailing"
  },
  "truck-options": {
    "kind": "cms-route",
    "collection": "ServiceOptions",
    "itemIds": [
      "3e1caa80-4220-4259-85a6-7507308ae938",
      "70c058bc-6400-4a8b-9fd5-8aa7039606de"
    ],
    "expectedPath": "/serviceoptions/tractor-trailer"
  },
  "ppf": {
    "kind": "wix-page",
    "pageId": "dz9gk",
    "title": "Paint Protection Film",
    "expectedPath": "/paintprotectionfilm"
  },
  "boat-ceramic": {
    "kind": "cms-item",
    "itemId": "2bdd353b-6c4b-40bb-8daa-6fc94fee0a4b",
    "expectedPath": "/Services/boat-ceramic-coating"
  },
  "camper-ceramic": {
    "kind": "cms-item",
    "itemId": "fd407579-06aa-4f20-90d0-e02563f9bf8d",
    "expectedPath": "/Services/camper-ceramic-coating"
  }
});
