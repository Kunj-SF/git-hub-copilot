function Home() {
  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-100">
      <h1 className="text-4xl font-bold text-blue-600 mb-4">Welcome to Our Application</h1>
      <p className="text-lg text-gray-700 mb-6 text-center">
        Explore our features and manage your tasks efficiently. Use the navigation menu to get started.
      </p>
      <button
        className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-md hover:bg-blue-700 transition"
        onClick={() => alert("Get Started!")}
      >
        Get Started
      </button>
    </div>
  );
}

export default Home;