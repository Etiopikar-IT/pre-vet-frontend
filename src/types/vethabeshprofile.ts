// types.ts
export interface VetHabeshaProfile {
  id: number;
  about_title: string;
  about_text: string;
  promo_video: string | null;
  promo_video_url: string | null;
  promo_video_poster: string | null;
  promo_video_poster_url: string | null;
  promo_video_caption: string;
  updated_at: string;
}