import Navbar from "./Navbar";

const PageLayout = ({ children }) => (
  <div className="min-h-screen bg-gray-50 flex flex-col">
    <Navbar />
    <main className="flex-1">{children}</main>
    <footer className="border-t border-gray-200 bg-white px-6 py-5 text-center text-sm text-gray-600">
      Route data:{" "}
      <a
        href="https://www.openstreetmap.org/copyright"
        target="_blank"
        rel="noreferrer"
        className="text-green-700 underline hover:text-green-800"
      >
        © OpenStreetMap contributors
      </a>
    </footer>
  </div>
);

export default PageLayout;
