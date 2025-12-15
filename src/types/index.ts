export type PropertyType = 'home' | 'shop';
export type ListingType = 'sale' | 'rent';

export interface Property {
    id: string;
    title: string;
    description: string;
    area: number;
    floor_number?: number;
    rooms?: number;
    type: PropertyType;
    listing_type: ListingType;
    price: number;
    images: string[];
    created_at: string;
    user_id: string;
    region?: string;
}

export interface Ad {
    id: string;
    title: string;
    image_url: string;
    link_type: 'internal' | 'external';
    link_value: string;
    is_active: boolean;
}

export interface FilterOptions {
    type?: PropertyType;
    listing_type?: ListingType;
    min_price?: number;
    max_price?: number;
    min_area?: number;
    max_area?: number;
    region?: string;
    min_rooms?: number;
}
