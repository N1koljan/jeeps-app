const PageHeader = ({ icon, title, children }) => (
  <div className="bg-gradient-to-br from-green-500 to-green-600 px-6 py-12 text-white">
    <div className="max-w-7xl mx-auto">
      <h1 className="text-3xl md:text-4xl font-bold mb-3 flex items-center gap-3">
        {icon && (
          <span className="text-4xl" aria-hidden="true">
            {icon}
          </span>
        )}
        {title}
      </h1>
      <div className="text-base opacity-95">{children}</div>
    </div>
  </div>
);

export default PageHeader;
