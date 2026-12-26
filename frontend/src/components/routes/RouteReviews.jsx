import { Edit2, MessageSquare, Star, Trash2 } from "lucide-react";
import { ErrorMessage, Loading } from "../common/Feedback";

const DAY_MS = 1000 * 60 * 60 * 24;

const formatDate = (dateText) => {
  const date = new Date(dateText);
  const days = Math.floor((new Date() - date) / DAY_MS);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  return date.toLocaleDateString();
};

const Review = ({ review, isOwn, onEdit, onDelete }) => (
  <li className="pb-6 last:pb-0 border-b last:border-0 flex items-start gap-4">
    <div
      aria-hidden="true"
      className="w-10 h-10 rounded-full bg-green-500 text-white flex items-center justify-center font-bold flex-shrink-0"
    >
      {review.userName.charAt(0).toUpperCase()}
    </div>
    <div className="flex-1 min-w-0">
      <div className="flex items-center justify-between mb-2 flex-wrap gap-2">
        <span className="font-semibold break-all">
          {review.userName}{" "}
          <span className="text-xs font-normal text-gray-500">
            {formatDate(review.createdAt)}
          </span>
        </span>
        <span
          className="flex gap-1"
          role="img"
          aria-label={`${review.rating} out of 5 stars`}
        >
          {Array.from({ length: review.rating }, (_, index) => (
            <Star
              key={index}
              className="w-4 h-4 fill-yellow-400 text-yellow-400"
            />
          ))}
        </span>
      </div>
      <p className="text-gray-600 break-words">{review.comment}</p>
      {isOwn && (
        <div className="flex items-center gap-2 mt-1 -ml-2">
          <button
            type="button"
            onClick={() => onEdit(review)}
            className="flex items-center gap-1 p-2 text-sm text-blue-600 hover:text-blue-700"
          >
            <Edit2 className="w-3.5 h-3.5" />
            Edit
          </button>
          <button
            type="button"
            onClick={() => onDelete(review)}
            className="flex items-center gap-1 p-2 text-sm text-red-600 hover:text-red-700"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete
          </button>
        </div>
      )}
    </div>
  </li>
);

const RouteReviews = ({ reviewData, userId, onWrite, onEdit, onDelete }) => {
  const { data, error, loading, reload } = reviewData;

  return (
    <section className="bg-white rounded-xl border border-gray-200 p-4 sm:p-6">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
        <h2 className="font-bold text-2xl flex items-center gap-2">
          <MessageSquare className="w-6 h-6 text-green-500" />
          User Reviews{data && ` (${data.totalReviews})`}
        </h2>
        <button
          type="button"
          onClick={onWrite}
          className="flex items-center gap-2 px-4 py-2.5 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors text-sm font-medium"
        >
          <MessageSquare className="w-4 h-4" />
          Write Review
        </button>
      </div>
      {loading && <Loading message="Loading reviews..." />}
      {error && <ErrorMessage message={error.message} onRetry={reload} />}
      {data?.reviews.length === 0 && (
        <p className="text-center text-gray-500 py-8">
          No reviews yet. Be the first to review!
        </p>
      )}
      {data?.reviews.length > 0 && (
        <ul className="space-y-6 max-h-[400px] overflow-y-auto pr-2">
          {data.reviews.map((review) => (
            <Review
              key={review.id}
              review={review}
              isOwn={review.userId === userId}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </ul>
      )}
    </section>
  );
};

export default RouteReviews;
