import { useState } from "react";
import { Star } from "lucide-react";
import { addReview, updateReview } from "../../services/reviewsApi";

const MIN_COMMENT = 10;
const MAX_COMMENT = 1000;

// Writes a new review, or changes the given one.
const ReviewDialog = ({ routeCode, review, onSaved, onSignInRequired, onClose }) => {
  const [rating, setRating] = useState(review?.rating ?? 0);
  const [comment, setComment] = useState(review?.comment ?? "");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const text = comment.trim();
    if (rating === 0) {
      setError("Please select a rating");
      return;
    }
    if (text.length < MIN_COMMENT) {
      setError(`Please write at least ${MIN_COMMENT} characters`);
      return;
    }

    setError("");
    setSaving(true);
    try {
      if (review) {
        await updateReview(review.id, { rating, comment: text });
      } else {
        await addReview({ routeCode, rating, comment: text });
      }
      onSaved(review ? "Review updated successfully!" : "Thank you for your feedback!");
    } catch (failure) {
      setSaving(false);
      if (failure.signInRequired) onSignInRequired();
      else setError(failure.message);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="review-title"
        className="bg-white rounded-xl max-w-md w-full max-h-[90vh] overflow-y-auto"
      >
        <div className="p-6 border-b">
          <h2 id="review-title" className="text-2xl font-bold">
            {review ? "Edit Review" : "Give Feedback"}
          </h2>
          <p className="text-gray-600 mt-1">
            {review ? "Update your review" : "Share your experience"} for Route{" "}
            {routeCode}
          </p>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <fieldset disabled={saving}>
            <legend className="block font-medium mb-2">Rating</legend>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  aria-label={`${star} ${star === 1 ? "star" : "stars"}`}
                  aria-pressed={star === rating}
                  className="p-1.5 transition-transform hover:scale-110"
                >
                  <Star
                    className={`w-8 h-8 ${
                      star <= rating
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-gray-300"
                    }`}
                  />
                </button>
              ))}
            </div>
          </fieldset>
          <div>
            <label htmlFor="review-comment" className="block font-medium mb-2">
              Your Comment
            </label>
            <textarea
              id="review-comment"
              placeholder="Share your experience with this route..."
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              rows={4}
              maxLength={MAX_COMMENT}
              disabled={saving}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 disabled:bg-gray-100"
            />
          </div>
          {error && (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 px-4 py-2.5 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors font-medium disabled:opacity-50"
            >
              {saving ? "Submitting..." : review ? "Update Review" : "Submit Feedback"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ReviewDialog;
