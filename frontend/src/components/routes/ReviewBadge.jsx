const BADGES = {
  needs_review: { text: "Needs review", style: "bg-amber-100 text-amber-800" },
  imported: { text: "Not yet verified", style: "bg-gray-100 text-gray-600" },
  verified: { text: "Verified", style: "bg-green-100 text-green-700" },
};

const ReviewBadge = ({ status }) => {
  const badge = BADGES[status];
  return badge ? (
    <span
      className={`inline-block rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap ${badge.style}`}
    >
      {badge.text}
    </span>
  ) : null;
};

export default ReviewBadge;
