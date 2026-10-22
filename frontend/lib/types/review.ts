export type Review = {
  id: number;
  rating: number; // 1-5
  content: string;
  name: string; // sudah final dari backend: nama asli atau "Anonim"
};

export type PaginatedReviews = {
  data: Review[];
  meta: {
    currentPage: number;
    lastPage: number;
    perPage: number;
    total: number;
  };
};

export type NewReviewPayload = {
  rating: number;
  name: string;
  isAnonymous: boolean;
  content: string;
}; 