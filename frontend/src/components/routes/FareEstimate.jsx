import { formatPeso } from "../../utils/format";

// The estimated fare for a known distance. Without a fare, the minimum is shown
// as "from", because the real one is not known. Without both, it is unknown.
const FareEstimate = ({ fare, minimumFare }) => {
  const amounts = fare ?? minimumFare;
  if (!amounts) {
    return <p className="text-sm text-gray-600">Fare unknown</p>;
  }
  const prefix = fare ? "" : "from ";

  return (
    <dl className="grid grid-cols-[1fr_auto] items-baseline gap-x-3 gap-y-1">
      <dt className="text-xs text-gray-600 font-medium">Estimated fare</dt>
      <dd className="text-base font-bold text-green-600 text-right whitespace-nowrap">
        {prefix}
        {formatPeso(amounts.regular)}
      </dd>
      <dt className="text-xs text-gray-600">Students, seniors and PWDs</dt>
      <dd className="text-sm font-semibold text-gray-700 text-right whitespace-nowrap">
        {prefix}
        {formatPeso(amounts.discounted)}
      </dd>
    </dl>
  );
};

export default FareEstimate;
