"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState, KeyboardEvent, ChangeEvent, useEffect } from "react";
import { useRouter } from "next/navigation";
import debounce from "lodash/debounce";

interface Location {
	id: number;
	name: string;
	latitude: number;
	longitude: number;
	country: string;
	admin1?: string;
}

export default function Home() {
	const router = useRouter();
	const [searchQuery, setSearchQuery] = useState("");
	const [isLoading, setIsLoading] = useState(false);
	const [locations, setLocations] = useState<Location[]>([]);
	const [suggestions, setSuggestions] = useState<Location[]>([]);
	const [showSuggestions, setShowSuggestions] = useState(false);

	// Debounced function to fetch suggestions
	const debouncedFetchSuggestions = debounce(async (query: string) => {
		if (!query.trim() || query.length < 2) {
			setSuggestions([]);
			return;
		}

		try {
			const response = await fetch(
				`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
					query
				)}&count=10&language=en&country=IN`
			);
			const data = await response.json();
			setSuggestions(data.results || []);
		} catch (error) {
			console.error("Error fetching suggestions:", error);
			setSuggestions([]);
		}
	}, 300);

	useEffect(() => {
		debouncedFetchSuggestions(searchQuery);
		return () => {
			debouncedFetchSuggestions.cancel();
		};
	}, [searchQuery]);

	const handleSearch = async () => {
		if (!searchQuery.trim()) return;
		setShowSuggestions(false);
		setIsLoading(true);
		try {
			const response = await fetch(
				`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
					searchQuery
				)}&language=en&country=IN`
			);
			const data = await response.json();
			if (data.results) {
				const locationsWithIds = data.results.map((loc: any, index: number) => ({
					...loc,
					id: loc.id || index + 1
				}));
				setLocations(locationsWithIds);
			} else {
				setLocations([]);
			}
		} catch (error) {
			console.error("Error searching locations:", error);
			setLocations([]);
		} finally {
			setIsLoading(false);
		}
	};

	const handleLocationSelect = (location: Location) => {
		try {
			// Store location data in localStorage
			localStorage.setItem(`location-${location.id}`, JSON.stringify(location));
			console.log("Stored location:", location);
			// Navigate to the location details page
			router.push(`/location/${location.id}`);
		} catch (error) {
			console.error("Error storing location:", error);
		}
	};

	const handleSuggestionClick = (suggestion: Location) => {
		setSearchQuery(suggestion.name);
		setSuggestions([]);
		handleLocationSelect(suggestion);
	};

	return (
		<div className="min-h-screen bg-gradient-to-b from-blue-50 to-blue-100 dark:from-gray-900 dark:to-gray-800">
			<main className="max-w-2xl mx-auto p-8">
				<h1 className="text-4xl font-bold text-center mb-8 text-blue-900 dark:text-blue-100">
					India Surf Location Search
				</h1>

				<div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
					<div className="relative">
						<div className="flex gap-2">
							<Input
								type="text"
								placeholder="Search for locations in India..."
								value={searchQuery}
								onChange={(e: ChangeEvent<HTMLInputElement>) => {
									setSearchQuery(e.target.value);
									setShowSuggestions(true);
								}}
								onKeyDown={(e: KeyboardEvent<HTMLInputElement>) =>
									e.key === "Enter" && handleSearch()
								}
								className="flex-1"
								onFocus={() => setShowSuggestions(true)}
							/>
							<Button
								onClick={handleSearch}
								disabled={isLoading}
								className="bg-blue-600 hover:bg-blue-700 text-white"
							>
								{isLoading ? "Searching..." : "Search"}
							</Button>
						</div>

						{/* Suggestions dropdown */}
						{showSuggestions && suggestions.length > 0 && (
							<div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-800 rounded-md shadow-lg border border-gray-200 dark:border-gray-700">
								{suggestions.map((suggestion) => (
									<div
										key={suggestion.id}
										className="px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer"
										onClick={() => handleSuggestionClick(suggestion)}
									>
										<div className="font-medium text-gray-900 dark:text-gray-100">
											{suggestion.name}
										</div>
										<div className="text-sm text-gray-500 dark:text-gray-400">
											{suggestion.admin1 ? `${suggestion.admin1}, India` : "India"}
										</div>
									</div>
								))}
							</div>
						)}
					</div>

					{locations.length > 0 && (
						<div className="mt-6 space-y-4">
							<h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200">
								Search Results in India
							</h2>
							<ul className="divide-y divide-gray-200 dark:divide-gray-700">
								{locations.map((location) => (
									<li
										key={location.id}
										className="py-4 hover:bg-gray-50 dark:hover:bg-gray-700 rounded transition-colors cursor-pointer"
										onClick={() => handleLocationSelect(location)}
									>
										<h3 className="font-medium text-gray-900 dark:text-gray-100">
											{location.name}
										</h3>
										<p className="text-sm text-gray-600 dark:text-gray-400">
											{location.admin1 ? `${location.admin1}, India` : "India"}
										</p>
										<div className="mt-2 text-sm text-gray-500 dark:text-gray-400">
											Lat: {location.latitude}° | Long: {location.longitude}°
										</div>
									</li>
								))}
							</ul>
						</div>
					)}

					{locations.length === 0 && searchQuery.trim() !== "" && !isLoading && (
						<div className="mt-6 text-center text-gray-600 dark:text-gray-400">
							No locations found in India. Try a different search term.
						</div>
					)}
				</div>
			</main>
		</div>
	);
}
