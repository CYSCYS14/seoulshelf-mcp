// Derived from the hosted service's public input & output contracts.
export declare const endpoint: 'https://tripshelf.pages.dev/mcp/all';
export declare const tools: Readonly<{
  "searchKorea": "seoulshelf_search_courses",
  "koreaDetail": "seoulshelf_get_course_detail",
  "searchWorld": "tripshelf_search_courses",
  "worldDetail": "tripshelf_get_course_detail",
  "dutyFree": "get_duty_free_rules",
  "itinerary": "build_itinerary_link"
}>;
export declare class ShelfError extends Error {
  constructor(code: string, message: string, details?: { status?: number; retryAfter?: string; rpcCode?: number });
  code: string; status?: number; retryAfter?: string; rpcCode?: number;
}
export type RequestOptions = { signal?: AbortSignal };
export type ClientOptions = { timeoutMs?: number };
export type Tool = { name: string; inputSchema: Record<string, unknown>; };
export type SearchKoreaInput = {
  "place"?: string;
  "theme"?: "art" | "beach" | "budget" | "culture" | "family" | "first_time" | "food" | "kpop" | "local" | "nature" | "night" | "photo" | "rainy_day" | "shopping" | "slow" | "solo";
  "days"?: number;
  "max_krw_per_person"?: number;
  "limit"?: number;
  "lang"?: "en" | "ko" | "ja" | "zh-CN" | "zh-TW" | "es" | "ar" | "fr" | "pt";
};
export type SearchKoreaResult = {
  "matches": number;
  "courses": Array<{
    "course_id": string;
    "title": string;
    "summary"?: string;
    "cities"?: Array<string>;
    "days": number;
    "nights"?: number;
    "themes"?: Array<string>;
    "rental_car_days"?: boolean;
    "estimated_cost": {
      "total_krw": number;
      "per_person_krw": number;
      "total_usd_approx"?: number;
      "travellers": number;
    };
  }>;
  unpriced?:string;
  "cost_note"?: string;
  "source": string;
  "data_version": string;
  "exchange_rate_date"?: string;
};
export type KoreaDetailInput = {
  "course_id": string;
  "lang"?: "en" | "ko" | "ja" | "zh-CN" | "zh-TW" | "es" | "ar" | "fr" | "pt";
};
export type KoreaDetailResult = {
  "course_id": string;
  "title": string;
  "summary"?: string;
  "cities"?: Array<string>;
  "days"?: number;
  "nights"?: number;
  "themes"?: Array<string>;
  "rental_car_days"?: boolean;
  "estimated_cost": {
    "total_krw": number;
    "per_person_krw": number;
    "total_usd_approx"?: number;
    "travellers": number;
  };
  summary_only:boolean;
  "example_start_date"?: string;
  "cost_breakdown_krw"?: {
    "transport"?: number;
    "food"?: number;
    "accommodation"?: number;
    "admissions_and_tours"?: number;
  };
  "itinerary"?: Array<{
    "day": number;
    "city": string;
    "transfer"?: {from?:string;to?:string;mode?:string;minutes?:number;depart?:string;arrive?:string};
    "stops": Array<{name:string;start?:string;end?:string;type?:string;opening_hours?:string;travel_from_previous?:{mode?:string;minutes?:number}}>;
    "rental_car"?: boolean;
    "transport_krw"?: number;
    "stay"?: {name?:string; estimated_krw_per_night?:number};
  }>;
  unpriced?:string;
  "cost_note"?: string;
  "source": string;
  "data_version": string;
  "exchange_rate_date"?: string;
};
export type SearchWorldInput = {
  "place"?: string;
  "theme"?: "art" | "beach" | "budget" | "culture" | "family" | "first_time" | "food" | "golf" | "hot_spring" | "local" | "nature" | "night" | "photo" | "rainy_day" | "shopping" | "slow" | "solo";
  "days"?: number;
  "max_krw_per_person"?: number;
  "no_rental_car"?: boolean;
  "limit"?: number;
  "lang"?: "en" | "ko" | "ja" | "zh-CN" | "zh-TW" | "es" | "ar" | "fr" | "pt";
};
export type SearchWorldResult = {
  "matches": number;
  "courses": Array<{
    "course_id": string;
    "title": string;
    "summary"?: string;
    "country"?: string;
    "cities"?: Array<string>;
    "days": number;
    "nights"?: number;
    "themes"?: Array<string>;
    "rental_car_days"?: boolean;
    "estimated_cost": {
      "total_krw": number;
      "per_person_krw": number;
      "total_usd_approx"?: number;
      "travellers": number;
    };
  }>;
  unpriced?:string;
  "cost_note"?: string;
  "source": string;
  "data_version": string;
  "exchange_rate_date"?: string;
};
export type WorldDetailInput = {
  "course_id": string;
  "lang"?: "en" | "ko" | "ja" | "zh-CN" | "zh-TW" | "es" | "ar" | "fr" | "pt";
};
export type WorldDetailResult = {
  "course_id": string;
  "title": string;
  "summary"?: string;
  "country"?: string;
  "cities"?: Array<string>;
  "days"?: number;
  "nights"?: number;
  "themes"?: Array<string>;
  "rental_car_days"?: boolean;
  "estimated_cost": {
    "total_krw": number;
    "per_person_krw": number;
    "total_usd_approx"?: number;
    "travellers": number;
  };
  summary_only:boolean;
  "example_start_date"?: string;
  "cost_breakdown_krw"?: {
    "transport"?: number;
    "food"?: number;
    "accommodation"?: number;
    "admissions_and_tours"?: number;
  };
  "itinerary"?: Array<{
    "day": number;
    "city": string;
    "transfer"?: {from?:string;to?:string;mode?:string;minutes?:number;depart?:string;arrive?:string};
    "stops": Array<{name:string;start?:string;end?:string;type?:string;opening_hours?:string;travel_from_previous?:{mode?:string;minutes?:number}}>;
    "rental_car"?: boolean;
    "transport_krw"?: number;
    "stay"?: {name?:string; estimated_krw_per_night?:number};
  }>;
  unpriced?:string;
  "cost_note"?: string;
  "source": string;
  "data_version": string;
  "exchange_rate_date"?: string;
};
export type DutyFreeInput = {
  "to": string;
  "from"?: string;
  "item"?: "all" | "goods" | "alcohol" | "tobacco" | "restricted" | "entry_form" | "tax_refund";
  "lang"?: "en" | "ko" | "ja" | "zh-CN" | "zh-TW" | "es" | "ar" | "fr" | "pt";
};
export type DutyFreeResult = {
  "open_in_app":string;
  "route": Record<string, unknown>;
  "item"?: string;
  "arriving"?: Record<string, unknown>;
  "returning_home"?: Record<string, unknown>;
  "inside_the_eu"?: Array<string>;
  "tax_refund_when_shopping"?: Record<string, unknown>;
  "notes"?: Array<string>;
  "source": string;
  "last_checked": string;
};
type Frozen<T> = T extends object ? { readonly [P in keyof T]: Frozen<T[P]> } : T;
export type ItineraryInput = {
  "course_id": string;
  "party_size": number;
  "start_date"?: string;
  "trip_days"?: number;
  "days"?: Array<{
    "day": number;
    "places": Array<string>;
  }>;
  "lang"?: "en" | "ko" | "ja" | "zh-CN" | "zh-TW" | "es" | "ar" | "fr" | "pt";
};
export type ItineraryResult = {
  "open_in_app": string;
  "based_on"?: string;
  "course_id": string;
  "language": string;
  "party_size": number;
  "start_date": string;
  "end_date": string;
  "days": number;
  "plan": Array<{
    "day": number;
    "date": string;
    "city": string;
    "places": Array<string>;
  }>;
  "estimated_cost"?: {
    "per_person_krw": number;
    "total_krw": number;
    "total_usd_approx"?: number;
    "travellers": number;
  };
  "cost_breakdown_krw"?: {
    "transport"?: number;
    "food"?: number;
    "accommodation"?: number;
    "admissions_and_tours"?: number;
  };
  "cost_note"?: string;
  "closed_on_the_day"?: Array<{
    "day"?: number;
    "date"?: string;
    "place"?: string;
  }>;
  "notes"?: Array<string>;
  "source": string;
  "data_version": string;
  "exchange_rate_date"?: string;
};
export interface ShelfClient {
  listTools(options?: RequestOptions): Promise<readonly Tool[]>;
  searchKorea(args?: SearchKoreaInput, options?: RequestOptions): Promise<Frozen<SearchKoreaResult>>;
  koreaDetail(args: KoreaDetailInput, options?: RequestOptions): Promise<Frozen<KoreaDetailResult>>;
  searchWorld(args?: SearchWorldInput, options?: RequestOptions): Promise<Frozen<SearchWorldResult>>;
  worldDetail(args: WorldDetailInput, options?: RequestOptions): Promise<Frozen<WorldDetailResult>>;
  dutyFree(args: DutyFreeInput, options?: RequestOptions): Promise<Frozen<DutyFreeResult>>;
  itinerary(args: ItineraryInput, options?: RequestOptions): Promise<Frozen<ItineraryResult>>;
}
export declare function createShelf(options?: ClientOptions): Readonly<ShelfClient>;
export type Course = Frozen<KoreaDetailResult | WorldDetailResult | SearchKoreaResult['courses'][number] | SearchWorldResult['courses'][number]>;
export declare function courseLink(course: Course): Readonly<{app:'SeoulShelf'|'TripShelf';href:string;rel:string}> | null;

export type BookingGuide = Readonly<{
  day:number; stopIndex:number|null; kind:'stay'|'stop'; name:string;
  app:'SeoulShelf'|'TripShelf'; href:string; rel:string; label:string; disclosure:string;
}>;
export declare function bookingGuides(detail:Frozen<KoreaDetailResult|WorldDetailResult>):readonly BookingGuide[];
