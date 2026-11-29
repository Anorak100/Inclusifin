export default function CountryLoading() {
  return (
    <div
      className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-pulse"
      role="status"
      aria-label="Loading country details"
    >
      <div className="h-4 w-48 bg-gray-200 rounded mb-6" />
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <div className="h-7 w-56 bg-gray-200 rounded mb-3" />
        <div className="h-4 w-80 max-w-full bg-gray-100 rounded" />
      </div>
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 h-72 mb-6" />
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 h-48 mb-6" />
    </div>
  );
}
