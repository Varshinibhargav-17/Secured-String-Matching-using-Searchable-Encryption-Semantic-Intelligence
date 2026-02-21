import Navbar from "./components/Navbar";
import UploadCard from "./components/UploadCard";
import SearchCard from "./components/SearchCard";

function App() {
  return (
    <div className="min-h-screen bg-gray-100 flex justify-center p-6">
      <div className="w-full max-w-3xl">
        <Navbar />
        <div className="bg-gray-100 p-6 rounded-b-2xl">
          <UploadCard />
          <SearchCard />
        </div>
      </div>
    </div>
  );
}

export default App;