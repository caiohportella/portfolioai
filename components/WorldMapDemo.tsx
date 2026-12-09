"use client";
import WorldMap from "@/components/ui/world-map";

export default function WorldMapDemo() {
  return (
    <div className="w-full px-6 pb-12">
      <div className="container mx-auto max-w-6xl">
        <WorldMap
          dots={[
            {
              start: {
                lat: -23.5505,
                lng: -46.6333,
              }, // São Paulo, BR
              end: {
                lat: 34.0522,
                lng: -118.2437,
              }, // Los Angeles, USA
            },
            {
              start: { lat: 34.0522, lng: -118.2437 }, // Los Angeles, USA
              end: { lat: 25.7617, lng: -80.1918 }, // Miami, USA
            },
            {
              start: { lat: 25.7617, lng: -80.1918 }, // Miami, USA
              end: { lat: 51.5074, lng: -0.1278 }, // London, UK
            },
            {
              start: { lat: 51.5074, lng: -0.1278 }, // London, UK
              end: { lat: 59.9139, lng: 10.7522 }, // Oslo, Norway
            },
            {
              start: { lat: 59.9139, lng: 10.7522 }, // Oslo, Norway
              end: { lat: -22.5609, lng: 17.0658 }, // Windhoek, Namibia
            },
            {
              start: { lat: -22.5609, lng: 17.0658 }, // Windhoek, Namibia
              end: { lat: 28.6139, lng: 77.2090 }, // Delhi, India
            },
            {
              start: { lat: 28.6139, lng: 77.2090 }, // Delhi, India
              end: { lat: 35.6762, lng: 139.6503 }, // Tokyo, Japan
            },
          ]}
        />
      </div>
    </div>
  );
}
