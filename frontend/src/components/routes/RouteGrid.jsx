import RouteCard from "./RouteCard";

const RouteGrid = ({ routes }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
    {routes.map((route) => (
      <RouteCard key={route.routeCode} route={route} />
    ))}
  </div>
);

export default RouteGrid;
