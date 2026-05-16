export const SelectTravelList = [
    {
        id:1,
        title: 'Just Me',
        desc: 'A solo traveler exploring Morocco',
        icon: 'user',
        people:'1 person'
    },
    {
        id:2,
        title: 'A Couple',
        desc: 'Two travelers enjoying Morocco together',
        icon: 'heart',
        people:'2 people'
    },
    {
        id:3,
        title: 'Family',
        desc: 'A family trip across Moroccan highlights',
        icon: 'home',
        people:'3 to 5 People'
    },
    {
        id:4,
        title: 'Friends',
        desc: 'A group adventure through Morocco',
        icon: 'users',
        people:'5 to 10 people'
    }
]

export const SelectBudgetOptions = [
    {
        id:1,
        title: 'Cheap',
        desc: 'Budget-friendly stays and activities',
        icon: 'wallet',
    },
    {
        id:2,
        title: 'Moderate',
        desc: 'Balanced comfort and value',
        icon: 'badge-dollar-sign',
    },
    {
        id:3,
        title: 'Luxury',
        desc: 'Premium experiences and stays',
        icon: 'gem',
    }
]

export const AI_PROMPT =
    'Generate a Morocco-only luxury travel plan for {location} for {totalDays} days for {traveler} with a {budget} budget. Return strict JSON with keys: hotel_options (name,address,price,image_url,geo_coordinates,rating,description), itinerary (day, plan[] where EACH DAY must include exactly 4 structured activities: 1) "Morning Activity", 2) "Lunch", 3) "Afternoon Experience", and 4) "Dinner" (and optionally "Nightlife"). Each plan item has time (e.g., Morning, Lunch, Afternoon, Dinner), place, details, image_url, geo_coordinates, ticket_pricing, rating), restaurants (name,cuisine,price_range), local_experiences (string array), transportation (string array), budget_estimate (string), best_travel_time (string), cultural_recommendations (string array). Include only real Moroccan places.';