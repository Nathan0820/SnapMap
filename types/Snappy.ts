export type Snappy = {
    id: string;
    title: string;
    description: string;
    date: string;
    location: string;
    longitude?: number; 
    latitude?: number; 
    mediaUrl?: string; 
    tag?: string;
};

export const tags = ["Entertainment", "Work", "Study"];