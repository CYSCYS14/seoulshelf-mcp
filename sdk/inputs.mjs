export const inputs = {
  "seoulshelf_search_courses": {
    "type": "object",
    "properties": {
      "place": {
        "type": "string",
        "maxLength": 60
      },
      "theme": {
        "type": "string",
        "enum": [
          "art",
          "beach",
          "budget",
          "culture",
          "family",
          "first_time",
          "food",
          "kpop",
          "local",
          "nature",
          "night",
          "photo",
          "rainy_day",
          "shopping",
          "slow",
          "solo"
        ]
      },
      "days": {
        "type": "integer",
        "minimum": 1,
        "maximum": 14
      },
      "max_krw_per_person": {
        "type": "integer",
        "minimum": 10000,
        "maximum": 100000000
      },
      "limit": {
        "type": "integer",
        "minimum": 1,
        "maximum": 8
      },
      "lang": {
        "type": "string",
        "enum": [
          "en",
          "ko",
          "ja",
          "zh-CN",
          "zh-TW",
          "es",
          "ar",
          "fr",
          "pt"
        ]
      }
    },
    "additionalProperties": false
  },
  "seoulshelf_get_course_detail": {
    "type": "object",
    "properties": {
      "course_id": {
        "type": "string",
        "maxLength": 60,
        "pattern": "^[a-z0-9][a-z0-9.-]*$"
      },
      "lang": {
        "type": "string",
        "enum": [
          "en",
          "ko",
          "ja",
          "zh-CN",
          "zh-TW",
          "es",
          "ar",
          "fr",
          "pt"
        ]
      }
    },
    "required": [
      "course_id"
    ],
    "additionalProperties": false
  },
  "tripshelf_search_courses": {
    "type": "object",
    "properties": {
      "place": {
        "type": "string",
        "maxLength": 60
      },
      "theme": {
        "type": "string",
        "enum": [
          "art",
          "beach",
          "budget",
          "culture",
          "family",
          "first_time",
          "food",
          "golf",
          "hot_spring",
          "local",
          "nature",
          "night",
          "photo",
          "rainy_day",
          "shopping",
          "slow",
          "solo"
        ]
      },
      "days": {
        "type": "integer",
        "minimum": 1,
        "maximum": 14
      },
      "max_krw_per_person": {
        "type": "integer",
        "minimum": 10000,
        "maximum": 100000000
      },
      "no_rental_car": {
        "type": "boolean"
      },
      "limit": {
        "type": "integer",
        "minimum": 1,
        "maximum": 8
      },
      "lang": {
        "type": "string",
        "enum": [
          "en",
          "ko",
          "ja",
          "zh-CN",
          "zh-TW",
          "es",
          "ar",
          "fr",
          "pt"
        ]
      }
    },
    "additionalProperties": false
  },
  "tripshelf_get_course_detail": {
    "type": "object",
    "properties": {
      "course_id": {
        "type": "string",
        "maxLength": 60,
        "pattern": "^[a-z0-9][a-z0-9.-]*$"
      },
      "lang": {
        "type": "string",
        "enum": [
          "en",
          "ko",
          "ja",
          "zh-CN",
          "zh-TW",
          "es",
          "ar",
          "fr",
          "pt"
        ]
      }
    },
    "required": [
      "course_id"
    ],
    "additionalProperties": false
  },
  "get_duty_free_rules": {
    "type": "object",
    "properties": {
      "to": {
        "type": "string",
        "maxLength": 40
      },
      "from": {
        "type": "string",
        "maxLength": 40
      },
      "item": {
        "type": "string",
        "enum": [
          "all",
          "goods",
          "alcohol",
          "tobacco",
          "restricted",
          "entry_form",
          "tax_refund"
        ]
      },
      "lang": {
        "type": "string",
        "enum": [
          "en",
          "ko",
          "ja",
          "zh-CN",
          "zh-TW",
          "es",
          "ar",
          "fr",
          "pt"
        ]
      }
    },
    "required": [
      "to"
    ],
    "additionalProperties": false
  },
  "build_itinerary_link": {
    "type": "object",
    "properties": {
      "course_id": {
        "type": "string",
        "maxLength": 60,
        "pattern": "^[a-z0-9][a-z0-9.-]*$"
      },
      "party_size": {
        "type": "integer",
        "minimum": 1,
        "maximum": 9
      },
      "start_date": {
        "type": "string",
        "maxLength": 10,
        "pattern": "^20\\d\\d-\\d\\d-\\d\\d$"
      },
      "trip_days": {
        "type": "integer",
        "minimum": 1,
        "maximum": 14
      },
      "days": {
        "type": "array",
        "maxItems": 14,
        "items": {
          "type": "object",
          "required": [
            "day",
            "places"
          ],
          "additionalProperties": false,
          "properties": {
            "day": {
              "type": "integer",
              "minimum": 1,
              "maximum": 14
            },
            "places": {
              "type": "array",
              "maxItems": 4,
              "items": {
                "type": "string",
                "maxLength": 120
              }
            }
          }
        }
      },
      "lang": {
        "type": "string",
        "enum": [
          "en",
          "ko",
          "ja",
          "zh-CN",
          "zh-TW",
          "es",
          "ar",
          "fr",
          "pt"
        ]
      }
    },
    "required": [
      "course_id",
      "party_size"
    ],
    "additionalProperties": false
  }
};
