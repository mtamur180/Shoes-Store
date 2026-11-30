export type PdpVariant = { id: string; color: string; colorHex: string; images: string[]; sizes: { id?: string; value: string; stock: number }[] };
export type PdpReview = { id: string; name: string; rating: number; date: string; body: string; verified: boolean };
export type StoryStyle = "gallery" | "material";
export type MaterialStorySlide = { heading?: string; body: string };
export type MaterialStory = { eyebrow?: string; title?: string; image?: string; slides: MaterialStorySlide[] };
export type PdpProduct = { id: string; slug: string; title: string; category: string; eyebrow: string; price: number; compareAtPrice?: number; rating: number; reviewCount: number; description: string; material: string; badge: string; variants: PdpVariant[]; specifications: [string, string][]; reviews: PdpReview[]; storyStyle?: StoryStyle; materialStory?: MaterialStory | null };
