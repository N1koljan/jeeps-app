import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, MapPin, Star, Heart, MessageSquare, Clock, CheckCircle, XCircle, Trash2, Edit2 } from "lucide-react";
import Navbar from "../components/layout/Navbar";
import { addFavorite, removeFavorite, checkFavorite } from "../services/favoritesApi";
import { getRouteReviews, addReview, deleteReview, updateReview, getRouteRating } from "../services/reviewsApi";

// Alert Component
const Alert = ({ message, type = "success", onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const bgColor = type === "success" ? "bg-blue-600" : "bg-red-500";
  const Icon = type === "success" ? CheckCircle : XCircle;

  return (
    <div className="fixed top-20 right-4 z-50 animate-slide-in">
      <div className={`${bgColor} text-white px-6 py-4 rounded-lg shadow-lg flex items-center gap-3 min-w-[300px]`}>
        <Icon className="w-6 h-6 flex-shrink-0" />
        <span className="font-medium">{message}</span>
        <button
          onClick={onClose}
          className="ml-auto hover:opacity-80 transition-opacity"
        >
          <XCircle className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

const routeDetails = {
  "01C": {
    stops: ["University of San Carlos South Campus", "J Alcantara", "Metro Colon", "Leon Kilat ST", "Colonnade Supermarket", "Gaisano Main", "University of Visayas", "Colon Obelisk", "MJ Cuenco Ave", "Tiburcio", "Padilla St.", "B Benidicto St.", "General Maxilom Ave St.", "Pier 3", "Pier 4"],
    schedule: "5:00 AM - 9:00 PM",
    distance: "5.2 km",
    rating: 5.0,
    reviews: [],
    travelTime: "20-25 minutes"
  },
  "01K": {
     stops: ["V Urgello", "Sacred Heart Hospital", "Southwestern University", "Elizabeth Mall", "Leon Kilat St.", "Colon", "Metro Gaisano", "Colonnade Supermarket", "University of Visayas", "Gaisano Main", "Brgy Parian", "Zulueta St.", "MJ Cuenco Ave", "National Statistic Office NSO", "General Maxilom Ave", "A Soriano Ave.", "SM City Cebu", "North Bus Terminal", "Cebu Doctors University", "CICC", "Parkmall"],
     schedule: "5:00 AM - 10:30 PM",
     distance: "6.8 km",
     rating: 5.0,
     reviews: [],
     travelTime: "30-35 minutes"
  },
  "02B": {
      stops: ["A. Bonifacio St", "Cebu South Bus Terminal CSBT", "Elizabeth Mall", "Leon Kilat St", "Metro Colon", "Colonnade Supermarket", "Gaisano Main", "University of Visayas", "P. Burgos St", "Legazpi Exit", "Pier 1", "Pier 2", "Pier 3"],
      schedule: "4:30 AM - 10:00 PM",
      distance: "5.5 km",
      rating: 5.0,
      reviews: [],
      travelTime: "30-35 minutes"
    },
  "03A": {
      stops: ["F Cababug St", "Skyes Asia", "Citi Park", "Sorroso International Hotel", "Castle Peak Hotel", "Pope John Paul II Ave", "PLDT", "Camelita Monastery", "St Joseph Parish", "The Persimmon", "Hopodromo", "Carreta Cemetery", "Imus Ave", "Museo Sugbo", "Cebu Technology University", "Vicente Gullas St", "Dionsio Jakosalem St", "Legaspi St", "Progreso St", "Carbon Public Market"],
      schedule: "5:00 AM - 9:30 PM",
      distance: "6.0 km",
      rating: 5.0,
      reviews: [],
      travelTime: "20-25 minutes"
  },
"03B": {
    stops: ["Sinudlan St", "St Parish St", "The Persimmon", "Hopodromo", "Carreta Cemetery", "University of San Carlos North Campus", "Fooda Saversmart", "Horizon 101", "Mango Square Mall", "Fuente Osmenia Circle", "Crown Regency Suites", "Abellan Sports Center", "Social Security System SSS", "GV Tower Hotel", "Metro Colon"],
    schedule: "5:00 AM - 9:30 PM",
    distance: "6.0 km",
    rating: 5.0,
    reviews: [],
    travelTime: "20-25 minutes"
  },
  "03L": {
    stops: ["P Cabantan", "Waterfront Hotel", "San Carlos Seminar Complex", "PLDT", "Camelita Monastary", "St Joseph Parish", "The Persimmon", "Hopodromo", "Carreta Cemetery", "Imus Ave", "Museo Sugbo", "Cplis", "Tiburcio Padilla St", "Commission on Audit COA", "Cebu Technology University", "Vicente Gullas St", "Dionsio Jakosalem St", "Legaspi St", "Progreso St", "Carbon Public Market"],
    schedule: "5:00 AM - 9:30 PM",
    distance: "6.0 km",
    rating: 5.0,
    reviews: [],
    travelTime: "20-25 minutes"
  },
  "03Q": {
    stops: ["Ayala Center Cebu", "Landers Supermarket", "Juan Luna Ave", "SM City Cebu"],
    schedule: "6:00 AM - 9:00 PM",
    distance: "5.0 km",
    rating: 5.0,
    reviews: [],
    travelTime: "20-25 minutes"
  },
  "04B": {
    stops: ["Stephenson St", "Salinas Drive", "Jy Square Mall", "Sudlon", "The Church of Christ of Latter Day Saints Temple", "Lahug Brgy Hall", "University of Philippines", "Gorordo Ave", "Escario Central Mall", "Cebu Provincial Capitol", "Cebu Doctors University", "Fuente Osmenia Circle", "Robinsons Place", "Crown Regency Hotel", "Abellana Sports Complex", "University of San Carlos Main Campus", "Colonnade Supermarket", "Legazpi St", "Cebu Metropolitan Cathedral", "Sto Nino Brgy Hall", "Osmenia Blvd", "Metropolitan Cebu Water District", "La Nueva", "Cebu City Hall", "Carbon Public Market"],
    schedule: "5:00 AM - 9:30 PM",
    distance: "7.5 km",
    rating: 5.0,
    reviews: [],
    travelTime: "20-25 minutes"
  },
"04H": {
    stops: ["Busay", "Marco Polo Hotel", "Jy Square Mall", "Sudlon", "The Church of Christ of Latter Day Saints Temple", "Lahug Brgy Hall", "University of Philippines", "Harold Hotel", "Escario Central Hotel", "Cebu Provincial Capitol", "Cebu Doctors University Hospital", "Fuente Osmenia Circle", "Robinsons Place", "Crown Regency Hotel", "Abellana Sports Complex", "University of Cebu", "Panganiban St", "Katipunan Lumber", "Carbon Public Market"],
    schedule: "5:00 AM - 9:30 PM",
    distance: "7.5 km",
    rating: 5.0,
    reviews: [],
    travelTime: "20-25 minutes"
  },
  "04I": {
    stops: ["Busay", "Cebu Veterance Drive", "Marco Polo Hotel", "Sudlon", "The Church of Christ of Latter Day Saints Temple", "Lahug Brgy Hall", "University of Philippines", "Harold Hotel", "Escario Central Hotel", "Cebu Provincial Capitol", "Cebu Doctors University Hospital", "Robinsons Place", "Crown Regency Hotel", "Abellana Sports Complex","Social Security System", "GV Tower Hotel", "University of Cebu", "Panganiban St", "Katipunan Lumber", "Progreso St", "Carbon Public Market"],
    schedule: "5:00 AM - 9:30 PM",
    distance: "7.5 km",
    rating: 5.0,
    reviews: [],
    travelTime: "20-25 minutes"
  },
  "04L": {
    stops: ["Lahug", "Jy Square Mall", "Sudlon", "The Church of Christ of Latter Day Saints Temple", "Lahug Brgy Hall", "University of Philippines", "Gorordo Ave", "Golden Peak Hotel", "Kuya J's Restaurant", "Cebu Parklane Hotel", "Pag-ibig Fund Cebu Office", "Standard Chartered Bank", "Insular Life Cebu Business Center", "Keppel Tower Cebu Business Park", "Pope John Paul II Ave", "PLDT", "Camilita Monastery", "St Joseph Parish", "SM City Cebu"],
    schedule: "5:30 AM - 9:00 PM",
    distance: "6.5 km",
    rating: 5.0,
    reviews: [],
    travelTime: "20-25 minutes"
  },
  "04M": {
    stops: ["Jy Square Mall", "Salinas Drive", "University of Southern Philippines", "IT Park", "Water Front Hotel", "Ayala Public Utility Vehicle Terminal"],
    schedule: "5:30 AM - 9:00 PM",
    distance: "5.5 km",
    rating: 5.0,
    reviews: [],
    travelTime: "20-25 minutes"
  },
"06B": {
    stops: ["Guadalupe Church", "Fooda Guadalupe", "Professional Regulations Commission PRC", "Cebu Provincial Capitol", "Cebu Doctors University Hospital", "Robinsons Place", "Crown Regency Hotel", "Abellana Sports Complex", "Social Security System SSS", "GV Tower Hotel", "Metro Colon", "Magallanes St", "Cebu City Hall", "La Nueva", "Osmenia Blvd"],
    schedule: "5:00 AM - 10:00 PM",
    distance: "6.0 km",
    rating: 5.0,
    reviews: [],
    travelTime: "20-25 minutes"
  },
  "06C": {
    stops: ["Guadalupe Church", "Fooda Guadalupe", "Professional Regulations Commission PRC", "Vicente Sotto Hospital", "Robinsons Place", "Crown Regency Hotel", "Abellana Sports Complex", "Social Security System SSS", "Metro Colon", "Plaridel St", "Carbon Public Market", "Cebu City Hall", "La Nueva", "Metropolitan Cebu Water District", "Osmenia Blvd"],
    schedule: "5:00 AM - 10:00 PM",
    distance: "6.0 km",
    rating: 5.0,
    reviews: [],
    travelTime: "20-25 minutes"
  },
  "06G": {
    stops: ["Guadalupe Church", "Fooda Guadalupe", "Professional Regulations Commission PRC", "Securities and Exchange Commission SEC", "Calamba Cemetery", "University of San Carlos South Campus", "J Alcantara", "Tres de Abril St", "Miller Hospital", "Carlock St", "Pasil Fish Market", "Don Carlos Gothong High School", "Carlock St", "R Padilla St"],
    schedule: "5:00 AM - 10:00 PM",
    distance: "5.5 km",
    rating: 5.0,
    reviews: [],
    travelTime: "20-25 minutes"
  },
  "06H": {
    stops: ["Guadalupe Church", "Fooda Guadalupe", "Professional Regulations Commission PRC", "Cebu Provincial Capitol", "Golden Peak Hotel", "Kuya J's Restaurant", "Ayala Center Cebu", "Keppel Tower Cebu Business Park", "Pope John Paul II Ave", "PLDT", "Camilita Monastery", "St Joseph Parish", "Cebu Daily News", "SM City Cebu"],
    schedule: "5:30 AM - 9:30 PM",
    distance: "7.0 km",
    rating: 5.0,
    reviews: [],
    travelTime: "20-25 minutes"
  },
"07B": {
    stops: ["Court of Appeals", "R Arcenas St", "Good Shepherd St", "Jose Fortichi St", "Cebu Provincial Capitol", "Cebu Doctors University Hospital", "Robinsons Place", "Crown Regency Hotel", "Abellana Sports Complex", "Social Security System SSS", "GV Tower Hotel", "Metro Colon", "Progreso St", "Carbon Public Market"],
    schedule: "5:00 AM - 9:30 PM",
    distance: "6.5 km",
    rating: 5.0,
    reviews: [],
    travelTime: "20-25 minutes"
  },
  "08F": {
    stops: ["Alumnos", "Tagunol St", "C Padilla St", "Carlock St", "Spolarium St", "Leon Kilat St", "Magallanes St", "P Burgos St", "Legaspi Extn", "Sergio Osmenia Jr Blvd", "Benidicto St", "JC Veyra St", "SM City Cebu"],
    schedule: "5:30 AM - 9:00 PM",
    distance: "5.0 km",
    rating: 5.0,
    reviews: [],
    travelTime: "20-25 minutes"
  },
  "08G": {
    stops: ["Alumnos", "Tagunol St", "C Padilla St", "Carlock St", "Spolarium St", "Leon Kilat St", "Metro Colon", "Metro Colonnade", "Gaisano Main", "University of Visayas", "Colon Obelisk", "MJ Cuenco Ave"],
    schedule: "5:00 AM - 9:30 PM",
    distance: "4.5 km",
    rating: 5.0,
    reviews: [],
    travelTime: "20-25 minutes"
  },
  "09C": {
    stops: ["Quiot", "Southwestern University Basak Campus", "Don Vicente Rama Memorial National High School", "Shopwise", "Mambaling Flyover", "Cebu Institute of Technology University CITU", "Salazar Colleges", "Cebu City Medical Center", "Cebu South Bus Terminal CSBT", "University of San Jose Recoletos", "Sikatuna St", "Colon Obelisk"],
    schedule: "5:00 AM - 10:00 PM",
    distance: "8.0 km",
    rating: 5.0,
    reviews: [],
    travelTime: "20-25 minutes"
  },
  "09F": {
    stops: ["Quiot", "Southwestern University Basak Campus", "Don Vicente Rama Memorial National High School", "Shopwise", "Mambaling Flyover", "Cebu Institute of Technology University CITU", "Salazar Colleges", "Cebu City Medical Center", "Cebu South Bus Terminal CSBT", "University of San Carlos Main Campus", "Gaisano Main", "University of Visayas", "Zulueta St", "MJ Cuenco St", "Cebu Technological University CTU", "Legazpi St", "Cebu Metropolitan Cathedral"],
    schedule: "5:00 AM - 10:00 PM",
    distance: "7.5 km",
    rating: 5.0,
    reviews: [],
    travelTime: "20-25 minutes"
  },
  "09G": {
    stops: ["Quiot", "Southwestern University Basak Campus", "Don Vicente Rama Memorial National High School", "Shopwise", "Mambaling Flyover", "C Padilla St", "R Padilla St", "Carlock St", "San Nicholas de Tolentino Parish Church", "Leon Kilat", "University of San Jose Recoletos", "Dionsio Jakosalem St", "Cebu City Hall", "La Nueva", "Metropolitan Cebu Water District", "Department of Foreign Affairs DFA", "Sto Nino Brgy Hall"],
    schedule: "5:00 AM - 10:00 PM",
    distance: "8.0 km",
    rating: 5.0,
    reviews: [],
    travelTime: "20-25 minutes"
  },
  "10F": {
    stops: ["Bulacao", "Pardo", "University of San Jose Recoletos Basak Campus", "Shopwise", "Mambaling Flyover", "Cebu Institute of Technology University CITU", "Salazar Colleges", "Cebu City Medical Center", "Cebu South Bus Terminal CSBT", "University of San Jose Recoletos", "Junquera St"],
    schedule: "4:30 AM - 10:00 PM",
    distance: "9.0 km",
    rating: 5.0,
    reviews: [],
    travelTime: "20-25 minutes"
  },
  "10G": {
    stops: ["Pardo", "University of San Jose Recoletos Basak Campus", "Shopwise", "Mambaling Flyover", "C Padilla St", "R Padilla St", "Carlock St", "San Nicholas de Tolentino Parish Church", "Leon Kilat", "Dionsio Jakosalem St", "Cebu City Hall", "La Nueva", "Metropolitan Cebu Water District", "Osmenia Blvd", "Sto Nino Brgy Hall"],
    schedule: "5:00 AM - 9:30 PM",
    distance: "5.0 km",
    rating: 5.0,
    reviews: [],
    travelTime: "20-25 minutes"
  },
  "10H": {
    stops: ["Bulacao", "Pardo", "University of San Jose Recoletos Basak Campus", "Shopwise", "Mambaling Flyover", "Cebu Institute of Technology University CITU", "Salazar Colleges", "Cebu City Medical Center", "Cebu South Bus Terminal CSBT", "University of San Jose Recoletos", "Tiburcio Padilla St", "B Benidicto St", "General Maxilom Ave Ext", "White Gold House", "A Soriano Ave", "SM City Cebu", "F Cabahug St", ],
    schedule: "5:00 AM - 9:30 PM",
    distance: "10.0 km",
    rating: 5.0,
    reviews: [],
    travelTime: "20-25 minutes"
  },
  "10M": {
    stops: ["Bulacao", "N. Bacalso Avenue", "Colon Street", "SM City Cebu", "Bulacao", "Pardo", "University of San Jose Recoletos Basak Campus", "Shopwise", "Mambaling Flyover", "Cebu Institute of Technology University CITU", "Salazar Colleges", "Cebu City Medical Center", "Cebu South Bus Terminal CSBT", "Elizabeth Mall", "Leon Kilat St", " Metro Colon", "Colonnade Supermarket", "Gaisano Main", "University of Visayas", "Colon Obelisk", "Zulueta St", "MJ Cuenco St", "National Statistics Office NSO", "Tiburcio Padilla St", "B Benedicto St", "General Maxilom Ave St", "SM City Cebu"],
    schedule: "5:00 AM - 9:30 PM",
    distance: "10.0 km",
    rating: 5.0,
    reviews: [],
    travelTime: "20-25 minutes"
  },
  "11A": {
    stops: ["Inayawan Church", "Rizal Avenue", "Tagunol St", "C Padilla St", "Carlock St", "Pasil Fish Market", "Spolarium St", "Magallanes St", "Dionsio Jakosalem St", "University of Visayas"],
    schedule: "4:30 AM - 10:00 PM",
    distance: "10.5 km",
    rating: 5.0,
    reviews: [],
    travelTime: "20-25 minutes"
  },
  "12D": {
    stops: ["Punta Princesa", "Tisa Elementary School", "Tisa National High School", "Katipunan St", "Labangon Public Market", "Labangon Elementary School", "Tres de Abril St", "N Bacalso St", "PDLT", "Cebu City Medical Center", "Cebu South Bus Terminal CSBT", "University of San Jose Recoletos", "University of San Carlos Main Campus", "Gaisano Main", "University of Visayas", "Colon Obelisk", "Vicente Gullas St", "University of Southern Philippines Foundation", "F Urdaneta St"],
    schedule: "5:00 AM - 10:00 PM",
    distance: "8.5 km",
    rating: 5.0,
    reviews: [],
    travelTime: "20-25 minutes"
  },
  "12G": {
    stops: ["Punta Princesa", "Punta Princesa Elementary School", "Miller Hospital", "Cebu Institute of Technology University CITU", "Carlock St", "B Aranas St", "Taboan Public Market", "Lakandula St", "Spolarium St", "University of San Jose Recoletos", "Dionoso Jakosalem St", "Cebu City Hall", "La Nueva", "Legaspi Exit", "Pier 1", "Pier 2", "Pier 3", "Pier 4", "Pier 5", "SM City Cebu" ],
    schedule: "5:00 AM - 9:30 PM",
    distance: "9.0 km",
    rating: 5.0,
    reviews: [],
    travelTime: "20-25 minutes"
  },
  "12I": {
    stops: ["Punta Princesa", "Tisa Elementary School", "Tisa", "Katipunan St", "Labangon Public Market", "Labangon Elementary School", "Tres de Abril St", "N Bacalso St", "PDLT", "Cebu City Medical Center", "Cebu South Bus Terminal CSBT", "University of San Jose Recoletos", "University of San Carlos Main Campus", "Gaisano Main", "University of Visayas", "Colon Obelisk", "Vicente Gullas St", "University of Southern Philippines Foundation", "P Burgos St", "Legazpi Exit", "Pier 1", "Pier 2", "Pier 3", "Pier 4", "Pier 5", "SM City Cebu"],
    schedule: "5:00 AM - 9:30 PM",
    distance: "9.0 km",
    rating: 5.0,
    reviews: [],
    travelTime: "20-25 minutes"
  },
  "12L": {
    stops: ["Punta Princesa", "Punta Princesa Elementary School", "Miller Hospital", "Labangon Public Market", "Labangon Elementary School", "Tres de Abril St", "N Bacalso St", "PDLT", "Cebu City Medical Center", "Cebu South Bus Terminal CSBT", "University of San Carlos Main Campus", "Calamba Cemetery", "Vicente Sotto Hospital", "Mango Square Mall", "Horizon 101", "Fooda Saversmart", "University of San Carlos North Campus", "Collegio de Immaculada Concepcion", "Ayala Center Cebu"],
    schedule: "5:30 AM - 9:00 PM",
    distance: "8.0 km",
    rating: 5.0,
    reviews: [],
    travelTime: "20-25 minutes"
  },
 "13B": {
    stops: ["Tintay Jeepney Terminal", "Cebe Mary Immaculate College", "Talamban Elementary School", "Gaisano Grand Mall", "Aicila Suites Hotel", "University of San Carlos Talamban Campus", "Banilad Town Center", "Gaisano Country Mall", "University of Cebu Banilad Campus", "Paradise Village Road", "Cebu Country Club", "Samantabhadra Institute", "Waterfront Hotel", "P Cabantan", "Pag-ibig", "Standard Chartered Bank", "Insular Life Cebu Business Center", "Ayala Center Cebu", "Hotel Elizabeth Cebu", "Asilo De La Milagrosa", "Collegio de la Immaculada Concepcion", "Gen Echaves St", "Allison Inn", "Ramos Public Market", "LS Pension House", "University of San Jose Recoletos", "Gaisano Main", "University of Visayas", "Colon Obelisk", "Vicente Gullas St", "Dionsio Jakosalem St", "Legaspi St", "Progreso St", "Carbon Public Market"],
    schedule: "4:30 AM - 10:00 PM",
    distance: "12.0 km",
    rating: 5.0,
    reviews: [],
    travelTime: "20-25 minutes"
  },
  "13C": {
        stops: ["Tintay Jeepney Terminal", "Cebu Mary Immaculate College", "Talamban Elementary School", "Gaisano Grand Mall", "Aicila Suites Hotel", "University of San Carlos Talamban Campus", "Banilad Town Center", "Gaisano Country Mall", "University of Cebu Banilad Campus", "Paradise Village Road", "Samantabhadra Institute", "Waterfront Hotel", "P Cabantan", "Pag-ibig", "Standard Chartered Bank", "Insular Life Cebu Business Center", "Ayala Center Cebu", "Hotel Elizabeth Cebu", "Asilo De La Milagrosa", "Collegio de la Immaculada Concepcion", "Gen Echaves St", "Sikatuna St", "Colon Obelisk", "University of Visayas", "Gaisano Main", "Colonnade Supermarket"],
    schedule: "4:30 AM - 10:00 PM",
    distance: "12.5 km",
    rating: 5.0,
    reviews: [],
    travelTime: "20-25 minutes"
  },
  "13H": {
        stops: ["Pit-os", "Bacayan", "Smeag Sparta", "Pelish English School", "Gaisano Grand Mall", "Aicila Suites Hotel", "University of San Carlos Talamban Campus", "Cebu Home Builders Center", "Oftana Suites", "Allure Hotel and Suites", "Benidicto College", "The Orchard Cebu Hotel and Suites", "SM J Mall", "Mandaue City", "Andy Hotel", "A Del Rosario St", "Mandaue Public Market", "Colonnade Supermarket Mandaue", "Mandaue City Sports and Cultural Complex", "Bureau of Internal Revenue", "New Mandaue Public Market"],
    schedule: "5:00 AM - 9:30 PM",
    distance: "11.0 km",
    rating: 5.0,
    reviews: [],
    travelTime: "20-25 minutes"
  },
  "14D": {
    stops: ["Ayala Center Cebu", "Quest Hotel Cebu", "Harolds Hotel Cebu", "Escario Central Mall", "Cebu Provincial Capitol", "Cebu Doctors University", "Robinsons Place", "Cebu Institute of Medicine", "University of San Carlos Main Campus", "Gaisano Main", "University of Visayas", "Colon Obelisk", "Vicente Gullas St", "Dionsio Jakosalem St", "Legazpi St"],
    schedule: "5:30 AM - 9:30 PM",
    distance: "4.0 km",
    rating: 5.0,
    reviews: [],
    travelTime: "20-25 minutes"
  },
  "17B": {
    stops: ["Apas", "Camp Lapu Lapu Elementary School", "PNP Training Center Field", "IT Park", "University of Southern Philippines", "Salinas Drive", "Lahug", "Jy Square Mall", "Sudlon", "The Church of Christ Latter Day Saints Temple", "Lahug Brgy Hall", "University of Philippines", "Harold Hotel", "Escario Central Hotel", "Cebu Provincial Capitol", "Cebu Doctors University Hospital", "Robinsons Place", "Crown Regency Hotel", "Abellana Sports Complex","Social Security System", "GV Tower Hotel", "Metro Colon", "University of San Jose Recoletos", "Magallanes St", "Progreso St", "Carbon Public Market"],
    schedule: "5:00 AM - 9:30 PM",
    distance: "7.0 km",
    rating: 5.0,
    reviews: [],
    travelTime: "20-25 minutes"
  },
  "17C": {
    stops: ["Apas", "Camp Lapu Lapu Elementary School", "PNP Training Center Field", "IT Park", "University of Southern Philippines", "Salinas Drive", "Lahug", "Jy Square Mall", "Sudlon", "The Church of Christ Latter Day Saints Temple", "Lahug Brgy Hall", "University of Philippines", "Gorordo Ave", "Golden Peak Hotel", "Royal Concourse Gourmet Mall", "Asilo Milagrosa", "Collegio de la Immaculada Concepcion", "University of San Carlos North Campus", "Fooda Saversmart", "Horizon 101", "Mango Square Mall", "Robinsons Place", "Cebu Institute of Medicine", "Cofta Mouldings Corporation", "LS Pension House 1", "University of San Carlos Main Campus", "Sogo", "GV Tower Hotel", "University Of Cebu", "Panganiban St", "Katipunan Lumber", "University of San Jose Recoletos", "Progreso St", "Carbon Public Market"],
    schedule: "5:00 AM - 9:30 PM",
    distance: "7.0 km",
    rating: 5.0,
    reviews: [],
    travelTime: "20-25 minutes"
  },
  "17D": {
    stops: ["Apas", "Camp Lapu Lapu Elementary School", "PNP Training Center Field", "IT Park", "University of Southern Philippines", "Salinas Drive", "Lahug", "Jy Square Mall", "Sudlon", "The Church of Christ Latter Day Saints Temple", "Lahug Brgy Hall", "University of Philippines", "Harold Hotel", "Escario Central Hotel", "Cebu Provincial Capitol", "Cebu Doctors University Hospital", "Robinsons Place", "Crown Regency Hotel", "Abellana Sports Complex","Social Security System", "GV Tower Hotel", "University of Cebu", "Panganiban St", "Taboan Public Market", "Spolarium St", "University of San Jose Recoletos", "Progreso St", "Carbon Public Market"],
    schedule: "5:00 AM - 9:30 PM",
    distance: "7.0 km",
    rating: 5.0,
    reviews: [],
    travelTime: "20-25 minutes"
  },
  "20A": {
    stops: ["Ayala Center Cebu", "Cebu Business Park Waste Water Treatment Facility", "Mactan St", "The Persimmon", "St Joseph Parish", "Express Inn", "Microdata System and Management Inc", "Ginebra San Miguel Inc", "Kingdom Resources Corporation", "Subangdako Elementary School", "National Telecommunication Office", "Matimco Inc", "Macro Tires Goodyear Autocare", "Collegio de la Immaculada Concepcion", "Hall of Justice", "Cebu International Convention Center", "Mandaue Public Market", "Colonnade Supermarket Mandaue", "Mandaue City Sports and Cultural Complex", "Bureau of Internal Revenue", "New Mandaue Public Market", "Bureau of Immigration", "Mandaue City Hall", "Cortes General Hospital", "SB Cabahug AC Cortes Ave", "Matimco Inc", "Department of Foreign Affairs DFA", "Pacific Mall"],
    schedule: "5:00 AM - 9:30 PM",
    distance: "8.0 km",
    rating: 5.0,
    reviews: [],
    travelTime: "20-25 minutes"
  },
  "21A": {
    stops: ["Royal Oaks International School", "Kosmos Furniture Designs Philippines Inc", "Bridges Town Square", "Hotel Nenita", "Grand Arcade Building", "Mandaue Coliseum", "STI College", "Savemore", "J Centre", "Mandaue City", "Coca Cola Bottlers Philippines Inc", "Macro Tires Goodyear Autocare", "Matimco Inc", "National Telecommunication Office", "Cebu North Bus Terminal", "F Cabahug St", "SM City Cebu"],
    schedule: "5:00 AM - 10:00 PM",
    distance: "8.5 km",
    rating: 5.0,
    reviews: [],
    travelTime: "20-25 minutes"
  },
  "22A": {
    stops: ["CM Cabuhug", "A Mabini St", "Mandaue City Central School", "Mandaue City Hall", "Gaisano Grand Mall", "A Del Rosario St", "Collegio de la Immaculada Concepcion", "Macro Tires Goodyear Autocare", "Matimco Inc", "National Telecommunication Office", "Subangdako Elementary School", "Kingdom Resources Corporation", "Ginebra San Miguel Inc", "Microdata System and Management Inc", "Express Inn", "St Joseph Parish", "The Persimmon", "Hopodromo", "Carreta Cemetery", "Imus Ave", "Museo Sugbo", "Cpils", "Tiburcio Padilla St", "National Statistics Office NSO", "Commission on Audit COA", "P Burgos St"],
    schedule: "5:00 AM - 10:00 PM",
    distance: "8.5 km",
    rating: 5.0,
    reviews: [],
    travelTime: "20-25 minutes"
  },
  "22D": {
    stops: ["CM Cabuhug", "A Mabini St", "Mandaue City Central School", "Mandaue City Hall", "Gaisano Grand Mall", "A Del Rosario St", "Collegio de la Immaculada Concepcion", "Macro Tires Goodyear Autocare", "Matimco Inc", "National Telecommunication Office", "Subangdako Elementary School", "Kingdom Resources Corporation", "Ginebra San Miguel Inc", "Microdata System and Management Inc", "Express Inn", "St Joseph Parish", "The Persimmon", "Hopodromo", "Carreta Cemetery", "Imus Ave", "Museo Sugbo", "Cpils", "Tiburcio Padilla St", "National Statistics Office NSO", "Commission on Audit COA", "P Burgos St"],
    schedule: "5:00 AM - 10:00 PM",
    distance: "8.5 km",
    rating: 5.0,
    reviews: [],
    travelTime: "20-25 minutes"
  },
  "22I": {
    stops: ["New Mandaue Public Market", "Bureau of Immigration", "Mandaue City Hall Post Office", "Mandaue City Hall", "Gaisano Grand Mall", "A Del Rosarios St", "Collegio de la Immaculada Concepcion", "Coca Cola", "Mandaue City", "SM J MALL", "The Orchard Cebu Hotel and Suites", "Benedicto College", "Allure Hotel and Suites", "Oftana Suites", "Cebu Homes and Builders Center", "Banilad Town Center", "Gaisano Country Mall"],
    schedule: "5:30 AM - 9:30 PM",
    distance: "7.0 km",
    rating: 5.0,
    reviews: [],
    travelTime: "20-25 minutes"
  },
"23-": {
    stops: ["Parkmall", "S&R Membership Shopping", "Cebu Doctors University", "St James Amusement Park", "Mandaue City Sports and Cultural Complex", "Bureau of Internal Revenue BIR", "New Mandaue Public Market", "Mandaue City Hospital", "Norkis Park", "Mandaue City Central School", "University of Visayas", "Tita Gwapa", "Bridge Towns Square", "Kosmos Furniture Designs Philippines Inc", "UN Avenue", "Mactan Marina Mall", "Savemore", "Ibo Elementary School", "EMD Carmelite School", "American International Training Institute", "Mactan Elementary School", "Mactan Shrine", "Mares Philippines", "Movenpick Hotel Mactan Island Cebu", "AITI Native Center", "BE Resort Macton", "Cebu Sea World", "Punta Engano Elementary and High School", "Amisa Residence" ],
    schedule: "6:00 AM - 9:00 PM",
    distance: "5.0 km",
    rating: 5.0,
    reviews: [],
    travelTime: "20-25 minutes"
  },
  "23D": {
    stops: ["Parkmall", "S&R Membership Shopping", "Cebu Doctors University", "St James Amusement Park", "Mandaue City Sports and Cultural Complex", "Bureau of Internal Revenue BIR", "New Mandaue Public Market", "Mandaue City Hospital", "Norkis Park", "Mandaue City Central School", "University of Visayas", "Hotel Nenita", "University of Cebu Mandaue and Lapu-Lapu Campus", "Mantawe Road", "Ompad St", "La Nueva Supermarket", "Super Metro Gaisano Lapu-Lapu", "Lapu-Lapu City PUJ Terminal"],
    schedule: "5:00 AM - 9:30 PM",
    distance: "10.0 km",
    rating: 5.0,
    reviews: [],
    travelTime: "20-25 minutes"
  },
  "62B": {
    stops: ["Pit-os", "Bacayan", "Smeag Sparta", "Pelish English School", "Gaisano Grand Mall", "Aicila Suites Hotel", "University of San Carlos Talamban Campus", "Banilad Town Center", "Gaisano Country Mall", "University of Cebu Banilad Campus", "Paradise Village Road", "Samantabhadra Institute", "Keppel Tower Cebu Business Park", "Ayala Center Cebu", "Hotel Elizabeth Cebu", "Asilo De La Milagrosa", "Collegio de la Immaculada Concepcion", "Gen Echaves St", "Allison Inn", "Sikatuna St", "Colon Obelisk", "Vicente Gullas St", "Dionoso Jakosalem St", "Legazpi St", "Progreso St", "Carbon Public Market"],
    schedule: "4:30 AM - 10:00 PM",
    distance: "13.0 km",
    rating: 5.0,
    reviews: [],
    travelTime: "20-25 minutes"
  },
  "MI-01A": {
    stops: ["Ompad St", "La Nueva Supermarket", "Super Metro Gaisano Lapu-Lapu", "Lapu-Lapu PUJ Terminal", "PLDT", "Gaisano Mactan", "Goldberry Suites and Hotel", "Mactan Marina Mall", "Savemore", "Ibo Elementary School", "EMD Carmelite School", "Mactan Shrine", "Mares Philippines", "Movenpick Hotel Mactan Island Cebu", "AITI Native Center", "Be Resorts Mactan", "Cebu Sea World", "Punta Engano Elementary and High School"],
    schedule: "5:00 AM - 9:30 PM",
    distance: "12.0 km",
    rating: 5.0,
    reviews: [],
    travelTime: "20-25 minutes"
  },
  "MI-02B": {
    stops: ["Imperial Palace Waterpark Resort and Spa", "Mactan Island Aquarium", "Cebu White Sand", "Maribago Bluewater Beach Resort and Spa", "Mactan Oasis Garden", "Sto Nino de Mactan Church", "Mactan Elementary School", "American International Training Institute", "EMD Carmelite School", "Ibo Elementary School", "Savemore", "Mactan Marina Mall", "UN Avenue", "Kosmos Furniture Design Philippines Inc", "Bridges Town Square", "Tita Gwapa", "Hotel Nenita", "Grand Arcade Building", "Mandaue Coliseum", "STI College", "Collegio de la Immaculada Concepcion", "Hall of Justice", "Parkmall"],
    schedule: "5:30 AM - 9:30 PM",
    distance: "7.5 km",
    rating: 5.0,
    reviews: [],
    travelTime: "20-25 minutes"
  },
  "MI-03A": {
    stops: ["Cordova", "Senor San Roque Parish Church", "Cordova Academy Cooperative School", "Cordova Municipal Hall", "Quezon National Highway", "Babang II Road", "Cattleya Gardens and Memorial Park", "Pilipog Elementary School", "Takan Public Market", "Sr Santo Nino Chapel", "Babag 2 Elementary School", "Mother of Perpetual Help Parish", "Babag Night High School", "Babag National High School", "Babag Elementary School", "Maria Ernestine School", "Tojong Hospital", "Lapu-Lapu City Central School", "Opon Kindergarten and Bursery School", "Lapu-Lapu Public Market"],
    schedule: "5:00 AM - 9:00 PM",
    distance: "10.0 km",
    rating: 5.0,
    reviews: [],
    travelTime: "20-25 minutes"
  },
  "MI-03B": {
    stops: ["Mepz1 2nd Ave Road", "Savemore", "Mactan Marina Mall", "The Bellavista Hotel", "Gaisano Mactan", "PLDT", "Lapu-Lapu City PUJ Terminal", "Super Metro Gaisano Lapu-Lapu", "Mantawe Road", "Mantawe Road", "BM Dimataga St", "Opon Plaza", "Our Lady of Rule Parish Church", "Eastern Christian School", "Lapu-Lapu City Central School", "Tojong Hospital", "Marie Ernestine School", "Babag Elementary School", "Babag National High School", "Babag Night High School", "Mother of Perpetual Help", "Babag 2 Elementary School", "Sr Santo Nino Chapel", "Takan Public Market Park", "Pilipog Elementary School", "Cattleya Gardens and Memorial Park", "Babang II Road", "Cordova Central School", "Cordova Central School", "Cordova Municipal Hall", "Senor San Roque Parish Church", "Cordova"],
    schedule: "5:00 AM - 9:30 PM",
    distance: "11.0 km",
    rating: 5.0,
    reviews: [],
    travelTime: "20-25 minutes"
  },
  "MI-04A": {
    stops: ["J Centre", "Savemore", "STI College", "Mandaue Coliseum", "Hotel Nenita", "University of Cebu Mandaue and Lapu-Lapu Campus", "Phoenix Publishing House", "Crown Regency Suites", "Pablo Verde Terminal", "Tamiya Terminal"],
    schedule: "5:30 AM - 9:00 PM",
    distance: "10.5 km",
    rating: 5.0,
    reviews: [],
    travelTime: "20-25 minutes"
  },
  "MI-04B": {
    stops: ["Mepz1 2nd Ave Road", "Savemore", "Mactan Marina Mall", "The Bellavista Hotel", "Gaisano Mactan", "PLDT", "Phoenix Publishing House", "Crown Regency Suites", "Robinsons Supermarket", "Tamiya Terminal", "Tamiya Terminal", "Robinsons Supermarket", "Crown Regency Suites", "Phoenix Publishing House", "PLDT", "Gaisano Mactan", "Goldberry Suites and Hotel", "Mactan Marina Mall", "Mepz1 2nd Ave Rd"],
    schedule: "5:00 AM - 9:30 PM",
    distance: "11.5 km",
    rating: 5.0,
    reviews: [],
    travelTime: "20-25 minutes"
  },
  "MI-05A": {
    stops: ["Mactan Cebu International Airport", "Timex Philippines Incorporated", "The Bellavista Hotel", "Gaisano Mactan", "PLDT", "Lapu-Lapu City PUJ Terminal", "Super Metro Gaisano Lapu-Lapu", "Mantawe Road", "BM Dimataga St", "Opon Plaza", "Cebu Mactan Ferry Terminal"],
    schedule: "5:00 AM - 9:30 PM",
    distance: "12.0 km",
    rating: 5.0,
    reviews: [],
    travelTime: "20-25 minutes"
  }
  // Add more routes following this format
};

const RouteDetailsPage = () => {
  const { code } = useParams();
  const navigate = useNavigate();
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [isFavorite, setIsFavorite] = useState(false);
  const [loading, setLoading] = useState(true);
  const [favoriteLoading, setFavoriteLoading] = useState(false);
  const [alerts, setAlerts] = useState([]);
  const [mapEnlarged, setMapEnlarged] = useState(false);

  // Review states
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [routeRating, setRouteRating] = useState(5.0);
  const [totalReviews, setTotalReviews] = useState(0);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [editingReview, setEditingReview] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);

  const showAlert = (message, type = "success") => {
    const id = Date.now();
    setAlerts(prev => [...prev, { id, message, type }]);
  };

  const removeAlert = (id) => {
    setAlerts(prev => prev.filter(alert => alert.id !== id));
  };

// Place this inside the RouteDetailsPage component function

const ROUTE_MAP_URLS = {
  // IMPORTANT: Replace these examples with your actual Google My Maps embed URLs
  // The value is the full 'src' URL from the iframe code you copied earlier
  "01C": "https://www.google.com/maps/d/embed?mid=1udJAbXcrlDrIbbqur2pPe8PHpIajsgE&hl=en&ehbc=2E312F",
  "01K": "https://www.google.com/maps/d/embed?mid=1qOq_P4jOS4cx0eqDKOG2wfC_mrelVnU&ehbc=2E312F",
  "02B": "https://www.google.com/maps/d/embed?mid=1Wz-J5tnWF7Cd6oRN5CErRSW1Q1nJwcQ&ehbc=2E312F",
  // ... continue for all your route codes
  "03A": "https://www.google.com/maps/d/embed?mid=1zY4I8ct3XsogIHgI8nfZgSko3nfFMvg&hl=en&ehbc=2E312F",
  "03B": "https://www.google.com/maps/d/embed?mid=1mzbXD9qpOOM0FiNO_K7TQ-VQCQgFmDo&hl=en&ehbc=2E312F",
  "03L": "https://www.google.com/maps/d/embed?mid=1yFfVLLnmOFosghJhB25YwduVvfywzOY&hl=en&ehbc=2E312F",
  "03Q": "https://www.google.com/maps/d/embed?mid=14nztVryga9htlmn95ZG6COhoURYKGWE&ehbc=2E312F",
  "04B": "https://www.google.com/maps/d/embed?mid=1hxAkBqVh6P2jCgmb9pG8wu8IjQ06awQ&hl=en&ehbc=2E312F",
  "04H": "https://www.google.com/maps/d/embed?mid=1RUKDWzULjM2-D8MG0CII9eZo82_m6II&hl=en&ehbc=2E312F",
  "04I": "https://www.google.com/maps/d/embed?mid=1_p59sUzd-GMv4AzbbnIUFQ-ap62DElU&ehbc=2E312F",
  "04L": "https://www.google.com/maps/d/embed?mid=101BY90R26AKQIOZ-fMHq2u5caknDbsA&ehbc=2E312F",
  "04M": "https://www.google.com/maps/d/embed?mid=1bt0emULUtXKwVoRz9GLwagX9RrLMfpI&hl=en&ehbc=2E312F",
  "06B": "https://www.google.com/maps/d/embed?mid=1NevXNFCjcT2JE0Br4fCLC6HxeraauKE&ehbc=2E312F",
"06C": "https://www.google.com/maps/d/embed?mid=1i0ns3IyP9hDPN4QrZ47Yq46MC_IXu24&ehbc=2E312F",
"06G": "https://www.google.com/maps/d/embed?mid=1lcF9WWsRnRB_rxmHnhjwy_-dIRl4hyk&ehbc=2E312F",
"06H": "https://www.google.com/maps/d/embed?mid=1pptdcqRmHbdxBMR7VEJpi0oIh6GR8_A&ehbc=2E312F",

"07B": "https://www.google.com/maps/d/embed?mid=1Krx-gQwWhdsVlmQebGp7Hl72ndgFyq8&hl=en&ehbc=2E312F",

"08F": "https://www.google.com/maps/embed?pb=!1m52!1m12!1m3!1d31404.35519263552!2d123.90251000000002!3d10.298245000000003!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!4m37!3e0!4m5!1s0x33a9996cf04797bb%3A0xb91b3e68c6622f48!2sSM%20City%20Cebu!3m2!1d10.3114191!2d123.91781639999999!4m5!1s0x33a9996957a7a081%3A0xca5960c0a7287652!2sA.%20Soriano%20Ave%2C%20Cebu%20City%2C%206000%20Cebu!3m2!1d10.310769599999999!2d123.91428529999999!4m5!1s0x33a9996795ac9e63%3A0x116ca7a84f62a22e!2sG.%20Gaisano%20St%2C%20Cebu%20City%2C%206000%20Cebu!3m2!1d10.3042699!2d123.9089765!4m5!1s0x33a9995de858409b%3A0xd864035109904273!2sTiburcio%20Padilla%20St%2C%20Cebu%20City%2C%206000%20Cebu!3m2!1d10.3019728!2d123.9073451!4m5!1s0x33a9995ec63cd8e5%3A0x6fc61f9d65dbf7ed!2s59%20Sikatuna%20St%2C%20Cebu%20City%2C%206000%20Cebu!3m2!1d10.2999751!2d123.90325709999999!4m5!1s0x33a99bf8c722b725%3A0x96322b41e8c74001!2sCandido%20Padilla%20St%2C%20Cebu%20City%2C%206000%20Cebu!3m2!1d10.2929555!2d123.8859488!5e0!3m2!1sen!2sph!4v1765206200551!5m2!1sen!2sph",

"08G": "https://www.google.com/maps/d/embed?mid=1DGwhDJ4aO7dlEj79HOuX3stpj5dBnNQ&hl=en&ehbc=2E312F",
"09C": "https://www.google.com/maps/d/embed?mid=1fCSzBrmUNRYgogbe5wL8hhEq0uVfbgE&hl=en&ehbc=2E312F",
"09F": "https://www.google.com/maps/d/embed?mid=17Y9Q8R_dHAQj0hPf31_p86xZvbCZ-RI&hl=en&ehbc=2E312F",
"09G": "https://www.google.com/maps/d/embed?mid=1baVzdld5aICEQxRM70Z5lqjq1qa71vk&ehbc=2E312F",
"10F": "https://www.google.com/maps/d/embed?mid=1vtvVb90_wEc0NG-x6I29uORrlfx5Ytg&ehbc=2E312F",

"10G": "https://www.google.com/maps/d/embed?mid=1vtvVb90_wEc0NG-x6I29uORrlfx5Ytg&ehbc=2E312F",

"10H": "https://www.google.com/maps/d/embed?mid=1bC-OFO37oyF2JzqqQ3sEZoCHgAgnjZk&ehbc=2E312F",

"10M": "https://www.google.com/maps/d/embed?mid=1Cbg1H4VfXaPpog74gLJ8X5HmTgdUUNQ&ehbc=2E312F",

"11A": "https://www.google.com/maps/d/embed?mid=1QAXMYQ7O1RopaH-TFLX7bk2-wgeu_Xo&hl=en&ehbc=2E312F",

"12D": "https://www.google.com/maps/d/embed?mid=1xPukHUVwZhEoiWHAjGD5AjGa7jzQl2s&hl=en&ehbc=2E312F",

"12G": "https://www.google.com/maps/d/embed?mid=1HEmp0ylyWxNgNbY3mqGSunFBW9T66CM&hl=en&ehbc=2E312F",

"12I": "https://www.google.com/maps/d/embed?mid=1-3snVXyXvk4vx_R5I5LORuWwhbtyYqg&hl=en&ehbc=2E312F",

"12L": "https://www.google.com/maps/d/embed?mid=18fE8FOcEjYz9ZtWYX4XtyQ34AbDOG9M&ehbc=2E312F",

"13B": "https://www.google.com/maps/d/embed?mid=1oox-PAIXXltTe0uNrBpG4Zs8Pv09UvI&hl=en&ehbc=2E312F",

"13C": "https://www.google.com/maps/d/embed?mid=1qm9eyNF3BLIbaAOzZWsK8wCIMYfQRGU&hl=en&ehbc=2E312F",

"13H": "https://www.google.com/maps/d/embed?mid=1Es2H3fjEBn4kpmRlAuc3N24zCHzLWt4&hl=en&ehbc=2E312F",

"14D": "https://www.google.com/maps/d/embed?mid=1pP48XmM8vFzaCgW-PjHPYAhAyeQc8Sg&hl=en&ehbc=2E312F",

"17B": "https://www.google.com/maps/d/embed?mid=1W8w3_BdG5ML1_JC8TB7SCSqUAQrM4sE&hl=en&ehbc=2E312F",

"17C": "https://www.google.com/maps/d/embed?mid=1PSjbdD_iYLApqVKVlNqduUkWnOLYVrs&hl=en&ehbc=2E312F",

"17D": "https://www.google.com/maps/d/embed?mid=1Af0K_Ly3smXCpRCqxDtpeeuxNOs4AZI&hl=en&ehbc=2E312F",

"20A": "https://www.google.com/maps/d/embed?mid=1Y0Qn4nx4caoD8gDfHRDoIWnPdARR47Q&hl=en&ehbc=2E312F",

"21A": "https://www.google.com/maps/d/embed?mid=1uLDZpGQI7hiXVy-dbefnhSNYa87V_3Y&hl=en&ehbc=2E312F",

"22A": "https://www.google.com/maps/d/embed?mid=1Pe3Cy0pII9l7w_bi53H9l68ULq2bw-k&hl=en&ehbc=2E312F",

"22D": "https://www.google.com/maps/d/embed?mid=1kKqMi4QEh9mWKSlLrZNhxGruB6e4xSk&hl=en&ehbc=2E312F",

"22I": "https://www.google.com/maps/d/embed?mid=1yLuBgk8XIyWsG4E1TwQox2Dp7nG6w68&hl=en&ehbc=2E312F",

"23-": "https://www.google.com/maps/d/embed?mid=1u3dtDaRWtLEulVS4tSPeyy7UAvmzssU&hl=en&ehbc=2E312F",

"23D": "https://www.google.com/maps/d/embed?mid=1FB-2xktxlpw2SsK2Pt_RvcdoLHGTnDA&hl=en&ehbc=2E312F",

"62B": "https://www.google.com/maps/d/embed?mid=1V1GI8SMBS2OiN-e9KsGr_edRfbDjCNw&hl=en&ehbc=2E312F",

"MI-01A": "https://www.google.com/maps/d/embed?mid=1NMbO-AwxkvN47TFsh79J8EgkulEETJg&hl=en&ehbc=2E312F",

"MI-02B": "https://www.google.com/maps/d/embed?mid=1LUURqQuYf8pFCO_vafpjaLEu2voDySA&hl=en&ehbc=2E312F",

"MI-03A": "https://www.google.com/maps/d/embed?mid=19E3Wc819Rw-eaTG-BI-GUCkOuqBHE90&hl=en&ehbc=2E312F",

"MI-03B": "https://www.google.com/maps/d/embed?mid=1CvFq6qrYuSr82LzAmO6B_x_xIBwfqfY&hl=en&ehbc=2E312F",

"MI-04A": "https://www.google.com/maps/d/embed?mid=1DzpTDl_PFYFu2a4a0OZk3kQbJq_pl0k&hl=en&ehbc=2E312F",

"MI-04B": "https://www.google.com/maps/d/embed?mid=1fl4_05-ALW4ztK_AddHY_39mEP1GQVA&hl=en&ehbc=2E312F",

"MI-05A": "https://www.google.com/maps/d/embed?mid=1smLaomnO10BVJztk2Iwyp2_zGnhq79w&hl=en&ehbc=2E312F"

};

// Get the specific map URL for the current route code
const mapUrl = ROUTE_MAP_URLS[code] || "placeholder-url-for-missing-map";
const isMapAvailable = mapUrl.startsWith("http");






const allRoutes = [
    { id: 1, code: "01C", route: "Private - Colon", area: "Central Area", baseFare: "₱13" },
    { id: 2, code: "01K", route: "Urgello - Parkmall", area: "Central Area", baseFare: "₱13" },
    { id: 3, code: "02B", route: "South Bus Terminal - Colon", area: "South Area", baseFare: "₱13" },
    { id: 4, code: "03A", route: "Mabolo - Carbon", area: "North Area", baseFare: "₱13" },
    { id: 5, code: "03B", route: "Mabolo - Carbon", area: "North Area", baseFare: "₱13" },
    { id: 6, code: "03L", route: "Mabolo - Carbon", area: "North Area", baseFare: "₱13" },
    { id: 7, code: "03Q", route: "SM - Ayala", area: "Central Area", baseFare: "₱13" },
    { id: 8, code: "04B", route: "Lahug, Plaza Housing - Carbon", area: "North Area", baseFare: "₱13" },
    { id: 9, code: "04H", route: "Lahug, Plaza Housing - Carbon", area: "North Area", baseFare: "₱13" },
    { id: 10, code: "04I", route: "Lahug, Plaza Housing - Carbon", area: "North Area", baseFare: "₱13" },
    { id: 11, code: "04L", route: "Lahug, Plaza Housing - Ayala", area: "Central Area", baseFare: "₱13" },
    { id: 12, code: "04M", route: "Lahug - Ayala", area: "Central Area", baseFare: "₱13" },
    { id: 13, code: "06B", route: "Guadalupe - Carbon", area: "Central Area", baseFare: "₱13" },
    { id: 14, code: "06C", route: "Guadalupe - Carbon", area: "Central Area", baseFare: "₱13" },
    { id: 15, code: "06G", route: "Guadalupe - C Padilla", area: "Central Area", baseFare: "₱13" },
    { id: 16, code: "06H", route: "Guadalupe - SM", area: "Central Area", baseFare: "₱13" },
    { id: 17, code: "07B", route: "Banawa - Carbon", area: "Central Area", baseFare: "₱13" },
    { id: 18, code: "08F", route: "Alumnos - SM", area: "Central Area", baseFare: "₱13" },
    { id: 19, code: "08G", route: "Alumnos - Colon", area: "Central Area", baseFare: "₱13" },
    { id: 20, code: "09C", route: "Basak - Colon", area: "South Area", baseFare: "₱15" },
    { id: 21, code: "09F", route: "Basak - Piaridel", area: "South Area", baseFare: "₱15" },
    { id: 22, code: "09G", route: "Basak - Colon", area: "South Area", baseFare: "₱15" },
    { id: 23, code: "10F", route: "Bulacao - Colon", area: "South Area", baseFare: "₱15" },
    { id: 24, code: "10G", route: "Pardo - Magallanes", area: "South Area", baseFare: "₱15" },
    { id: 25, code: "10H", route: "Bulacao - SM", area: "South Area", baseFare: "₱15" },
    { id: 26, code: "10M", route: "Bulacao - SM", area: "South Area", baseFare: "₱15" },
    { id: 27, code: "11A", route: "Inayawan - Colon", area: "South Area", baseFare: "₱15" },
    { id: 28, code: "12D", route: "Labangon - Colon", area: "South Area", baseFare: "₱15" },
    { id: 29, code: "12G", route: "Labangon - SM", area: "South Area", baseFare: "₱15" },
    { id: 30, code: "12I", route: "Labangon - SM", area: "South Area", baseFare: "₱15" },
    { id: 31, code: "12L", route: "Labangon - Ayala", area: "South Area", baseFare: "₱15" },
    { id: 32, code: "13B", route: "Talamban - Carbon", area: "North Area", baseFare: "₱18" },
    { id: 33, code: "13C", route: "Talamban - Colon", area: "North Area", baseFare: "₱18" },
    { id: 34, code: "13H", route: "Pit-os - Mandaue Public Market", area: "North Area", baseFare: "₱18" },
    { id: 35, code: "14D", route: "Ayala - Colon", area: "Central Area", baseFare: "₱13" },
    { id: 36, code: "17B", route: "Apas Lahug - Carbon", area: "North Area", baseFare: "₱13" },
    { id: 37, code: "17C", route: "Apas Lahug - Carbon", area: "North Area", baseFare: "₱13" },
    { id: 38, code: "17D", route: "Apas Lahug - Carbon", area: "North Area", baseFare: "₱13" },
    { id: 39, code: "20A", route: "Mandaue - Ayala", area: "North Area", baseFare: "₱15" },
    { id: 40, code: "21A", route: "Mandaue - Cathedral", area: "North Area", baseFare: "₱15" },
    { id: 41, code: "22A", route: "Mandaue - Cathedral", area: "North Area", baseFare: "₱15" },
    { id: 42, code: "22D", route: "Mandaue - Cathedral", area: "North Area", baseFare: "₱15" },
    { id: 43, code: "22I", route: "Mandaue - Gaisano Country Mall", area: "North Area", baseFare: "₱15" },
    { id: 44, code: "23-", route: "Parkmall", area: "North Area", baseFare: "₱15" },
    { id: 45, code: "23D", route: "Parkmall - Opon", area: "North Area", baseFare: "₱15" },
    { id: 46, code: "62B", route: "Pit-os - Carbon", area: "North Area", baseFare: "₱18" },
    { id: 47, code: "MI-01A", route: "Mactan", area: "North Area", baseFare: "₱18" },
    { id: 48, code: "MI-02B", route: "Mandaue - Parkmall", area: "North Area", baseFare: "₱15" },
    { id: 49, code: "MI-03A", route: "Cordova - Lapu Lapu", area: "North Area", baseFare: "₱18" },
    { id: 50, code: "MI-03B", route: "Mactan", area: "North Area", baseFare: "₱18" },
    { id: 51, code: "MI-04A", route: "Mactan - Tamiya", area: "North Area", baseFare: "₱18" },
    { id: 52, code: "MI-04B", route: "Mactan", area: "North Area", baseFare: "₱18" },
    { id: 53, code: "MI-05A", route: "Mactan - Opon", area: "North Area", baseFare: "₱18" }
  ];

  const routeInfo = allRoutes.find(r => r.code === code);
  const details = routeDetails[code] || {
    stops: ["Start Point", "Stop 1", "Stop 2", "Stop 3", "End Point"],
    schedule: "5:00 AM - 10:00 PM",
    distance: "7.5 km",
    travelTime: "15-20 minutes"
  };

  const selectedRoute = {
    code: code,
    name: routeInfo?.route || "Unknown Route",
    area: routeInfo?.area || "Unknown Area",
    fare: routeInfo?.baseFare || "₱13",
    ...details
  };

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    setCurrentUser(user);
  }, []);

  useEffect(() => {
    const fetchReviewsAndRating = async () => {
      try {
        setReviewsLoading(true);

        const reviewsData = await getRouteReviews(code);
        setReviews(reviewsData);

        const ratingData = await getRouteRating(code);
        setRouteRating(ratingData.averageRating);
        setTotalReviews(ratingData.totalReviews);
      } catch (error) {
        console.error("Error fetching reviews:", error);
        showAlert("Failed to load reviews", "error");
      } finally {
        setReviewsLoading(false);
      }
    };

    fetchReviewsAndRating();
  }, [code]);

  useEffect(() => {
    const checkIfFavorited = async () => {
      try {
        setLoading(true);
        const favorited = await checkFavorite(code);
        setIsFavorite(favorited);
      } catch (error) {
        console.error("Error checking favorite:", error);
      } finally {
        setLoading(false);
      }
    };

    checkIfFavorited();
  }, [code]);

  const handleBack = () => {
    navigate("/routes");
  };

  const handleToggleFavorite = async () => {
    try {
      setFavoriteLoading(true);

      if (isFavorite) {
        await removeFavorite(code);
        setIsFavorite(false);
        showAlert("Removed from favorites!", "success");
      } else {
        await addFavorite({
          routeCode: selectedRoute.code,
          routeName: selectedRoute.name,
          area: selectedRoute.area,
          baseFare: selectedRoute.fare,
          distance: selectedRoute.distance
        });
        setIsFavorite(true);
        showAlert("Added to favorites!", "success");
      }
    } catch (error) {
      console.error("Error toggling favorite:", error);
      showAlert(error.message || "Failed to update favorites", "error");
    } finally {
      setFavoriteLoading(false);
    }
  };

  const handleSubmitReview = async () => {
    if (rating === 0) {
      showAlert("Please select a rating", "error");
      return;
    }
    if (!comment.trim()) {
      showAlert("Please enter a comment", "error");
      return;
    }

    try {
      setSubmittingReview(true);

      if (editingReview) {
        const updatedReview = await updateReview(editingReview.id, {
          rating,
          comment: comment.trim(),
        });

        setReviews(prev =>
          prev.map(r => r.id === editingReview.id ? updatedReview : r)
        );
        showAlert("Review updated successfully!", "success");
      } else {
        const newReview = await addReview({
          routeCode: code,
          rating,
          comment: comment.trim(),
          userName: currentUser?.name || "Anonymous User",
        });

        setReviews(prev => [newReview, ...prev]);
        showAlert("Thank you for your feedback!", "success");
      }

      const ratingData = await getRouteRating(code);
      setRouteRating(ratingData.averageRating);
      setTotalReviews(ratingData.totalReviews);

      setFeedbackOpen(false);
      setRating(0);
      setComment("");
      setEditingReview(null);
    } catch (error) {
      console.error("Error submitting review:", error);
      showAlert(error.message || "Failed to submit review", "error");
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleEditReview = (review) => {
    setEditingReview(review);
    setRating(review.rating);
    setComment(review.comment);
    setFeedbackOpen(true);
  };

  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm("Are you sure you want to delete this review?")) {
      return;
    }

    try {
      await deleteReview(reviewId);
      setReviews(prev => prev.filter(r => r.id !== reviewId));

      const ratingData = await getRouteRating(code);
      setRouteRating(ratingData.averageRating);
      setTotalReviews(ratingData.totalReviews);

      showAlert("Review deleted successfully!", "success");
    } catch (error) {
      console.error("Error deleting review:", error);
      showAlert(error.message || "Failed to delete review", "error");
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMs = now - date;
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

    if (diffInDays === 0) return "Today";
    if (diffInDays === 1) return "Yesterday";
    if (diffInDays < 7) return `${diffInDays} days ago`;
    if (diffInDays < 30) return `${Math.floor(diffInDays / 7)} weeks ago`;
    if (diffInDays < 365) return `${Math.floor(diffInDays / 30)} months ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      {alerts.map(alert => (
        <Alert
          key={alert.id}
          message={alert.message}
          type={alert.type}
          onClose={() => removeAlert(alert.id)}
        />
      ))}

      <div className="bg-gradient-to-r from-green-500 to-green-600 text-white py-8 px-6">
        <div className="mx-auto max-w-7xl">
          <button
            onClick={handleBack}
            className="flex items-center gap-2 mb-4 px-4 py-2 rounded-lg bg-white/20 hover:bg-white/30 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Routes
          </button>

          <div className="flex items-start justify-between flex-wrap gap-4">
            <div className="space-y-3">
              <div className="flex items-center gap-3 flex-wrap">
                <span className="bg-white text-green-600 font-bold text-xl px-5 py-2 rounded-full">
                  {selectedRoute.code}
                </span>
                <h1 className="text-3xl font-bold">{selectedRoute.name}</h1>
              </div>
              <div className="flex items-center gap-6 text-sm opacity-90 flex-wrap">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  <span>{selectedRoute.distance}</span>
                </div>
                <span>•</span>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  <span>{selectedRoute.schedule}</span>
                </div>
                <span>•</span>
                <span className="font-semibold text-lg">{selectedRoute.fare} Base Fare</span>
              </div>
            </div>

            <div className="flex items-center gap-2 bg-white/20 px-4 py-2 rounded-lg">
              <Star className="w-5 h-5 fill-yellow-300 text-yellow-300" />
              <span className="font-bold text-lg">{routeRating.toFixed(1)}</span>
              <span className="text-sm">/5.0 ({totalReviews} {totalReviews === 1 ? 'review' : 'reviews'})</span>
            </div>
          </div>
        </div>
      </div>

      <div className="px-6 py-8 mx-auto max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {/* Route Stops Section */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h2 className="font-bold text-2xl mb-6 flex items-center gap-2">
                <MapPin className="w-6 h-6 text-green-500" />
                Route Stops
              </h2>
              <div className="max-h-96 overflow-y-auto space-y-1">
                {selectedRoute.stops.map((stop, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-4 py-3 border-l-2 border-green-500 pl-6 hover:bg-gray-50 transition-colors rounded-r"
                  >
                    <div className="w-4 h-4 rounded-full bg-green-500 -ml-[1.65rem] border-4 border-white shadow" />
                    <span className="font-medium">{stop}</span>
                    {index === 0 && (
                      <span className="ml-auto bg-green-100 text-green-700 text-xs px-3 py-1 rounded-full font-medium">
                        Start
                      </span>
                    )}
                    {index === selectedRoute.stops.length - 1 && (
                      <span className="ml-auto bg-blue-100 text-blue-700 text-xs px-3 py-1 rounded-full font-medium">
                        End
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* User Reviews Section */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
                <h2 className="font-bold text-2xl flex items-center gap-2">
                  <MessageSquare className="w-6 h-6 text-green-500" />
                  User Reviews ({totalReviews})
                </h2>
                <button
                  onClick={() => {
                    setEditingReview(null);
                    setRating(0);
                    setComment("");
                    setFeedbackOpen(true);
                  }}
                  className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors text-sm font-medium"
                >
                  <MessageSquare className="w-4 h-4" />
                  Write Review
                </button>
              </div>

              {reviewsLoading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-500"></div>
                </div>
              ) : (
                <div className="space-y-6 max-h-[400px] overflow-y-auto pr-2">
                  {reviews.length > 0 ? (
                    reviews.map((review) => (
                      <div key={review.id} className="pb-6 last:pb-0 border-b last:border-0">
                        <div className="flex items-start gap-4">
                          <div className="w-10 h-10 rounded-full bg-green-500 text-white flex items-center justify-center font-bold flex-shrink-0">
                            {review.userName?.charAt(0).toUpperCase() || 'U'}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-2 flex-wrap gap-2">
                              <div className="flex items-center gap-3">
                                <span className="font-semibold">{review.userName || 'Anonymous'}</span>
                                <span className="text-xs text-gray-500">{formatDate(review.createdAt)}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                {Array.from({ length: review.rating }).map((_, i) => (
                                  <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                                ))}
                              </div>
                            </div>
                            <p className="text-gray-600 mb-2">{review.comment}</p>

                            {currentUser?.id === review.userId && (
                              <div className="flex items-center gap-2 mt-2">
                                <button
                                  onClick={() => handleEditReview(review)}
                                  className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 transition-colors"
                                >
                                  <Edit2 className="w-3 h-3" />
                                  Edit
                                </button>
                                <button
                                  onClick={() => handleDeleteReview(review.id)}
                                  className="flex items-center gap-1 text-xs text-red-600 hover:text-red-700 transition-colors"
                                >
                                  <Trash2 className="w-3 h-3" />
                                  Delete
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-center text-gray-500 py-8">No reviews yet. Be the first to review!</p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-3">
              <h3 className="font-semibold mb-4 text-lg">Quick Actions</h3>
              <button
                onClick={handleToggleFavorite}
                disabled={favoriteLoading || loading}
                className={`w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg transition-colors font-medium ${
                  isFavorite
                    ? "bg-red-500 text-white hover:bg-red-600"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                } ${(favoriteLoading || loading) ? "opacity-50 cursor-not-allowed" : ""}`}
              >
                <Heart className={`w-5 h-5 ${isFavorite ? "fill-white" : ""}`} />
                {favoriteLoading ? "Loading..." : isFavorite ? "Remove from Favorites" : "Add to Favorites"}
              </button>
              <button
                onClick={() => {
                  setEditingReview(null);
                  setRating(0);
                  setComment("");
                  setFeedbackOpen(true);
                }}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-green-500 text-white hover:bg-green-600 transition-colors font-medium"
              >
                <MessageSquare className="w-5 h-5" />
                Give Feedback
              </button>
            </div>


            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h3 className="font-semibold mb-4 text-lg">Route Information</h3>
              <div className="space-y-4">
                <div>
                  <div className="flex items-center gap-2 text-gray-500 mb-1">
                    <Clock className="w-4 h-4" />
                    <span className="text-sm">Operating Hours</span>
                  </div>
                  <p className="font-semibold ml-6">{selectedRoute.schedule}</p>
                </div>
                <div className="border-t pt-4">
                  <div className="flex items-center gap-2 text-gray-500 mb-1">
                    <MapPin className="w-4 h-4" />
                    <span className="text-sm">Total Distance</span>
                  </div>
                  <p className="font-semibold ml-6">{selectedRoute.distance}</p>
                </div>
                <div className="border-t pt-4">
                  <div className="flex items-center gap-2 text-gray-500 mb-1">
                    <MapPin className="w-4 h-4" />
                    <span className="text-sm">Area</span>
                  </div>
                  <p className="font-semibold ml-6">{selectedRoute.area}</p>
                </div>
              </div>
            </div>

         
<div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
    <div className="p-6 border-b flex items-center justify-between">
        <h3 className="font-semibold text-lg flex items-center gap-2">
            <MapPin className="w-5 h-5 text-green-500" />
            Route Map
        </h3>
        {isMapAvailable && (
            <button
                onClick={() => setMapEnlarged(true)}
                className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors text-sm font-medium"
            >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                </svg>
                Enlarge Map
            </button>
        )}
    </div>

    {isMapAvailable ? (
        <iframe
            src={mapUrl} // <-- DYNAMIC URL
            title={`Route ${code} Map`}
            width="100%"
            height="256"
            style={{ border: 0 }}
            allowFullScreen=""
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
        ></iframe>
    ) : (
        <div className="bg-gray-50 border-2 border-dashed border-gray-300 h-64 flex flex-col items-center justify-center text-gray-400">
            <MapPin className="w-16 h-16 mb-3" />
            <p className="text-lg font-medium">Map Unavailable</p>
            <p className="text-sm">Embed URL not found for route {code}</p>
        </div>
    )}
</div>


          </div>
        </div>
      </div>

      {/* Feedback Modal */}
      {feedbackOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full">
            <div className="p-6 border-b">
              <h2 className="text-2xl font-bold">
                {editingReview ? 'Edit Review' : 'Give Feedback'}
              </h2>
              <p className="text-gray-600 mt-1">
                {editingReview ? 'Update your review' : 'Share your experience'} for Route {selectedRoute.code}
              </p>
            </div>
            <div className="p-6 space-y-6">
              <div>
                <label className="block font-medium mb-2">Rating</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="transition-transform hover:scale-110"
                      disabled={submittingReview}
                    >
                      <Star
                        className={`w-8 h-8 ${
                          star <= rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block font-medium mb-2">Your Comment</label>
                <textarea
                  placeholder="Share your experience with this route..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  rows={4}
                  disabled={submittingReview}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 disabled:bg-gray-100"
                />
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setFeedbackOpen(false);
                    setRating(0);
                    setComment("");
                    setEditingReview(null);
                  }}
                  disabled={submittingReview}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmitReview}
                  disabled={submittingReview}
                  className="flex-1 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors font-medium disabled:opacity-50"
                >
                  {submittingReview ? 'Submitting...' : editingReview ? 'Update Review' : 'Submit Feedback'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Enlarged Map Modal */}
      {mapEnlarged && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-6xl h-[80vh] flex flex-col">
            <div className="p-6 border-b flex items-center justify-between">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <MapPin className="w-6 h-6 text-green-500" />
                Route {selectedRoute.code} - {selectedRoute.name}
              </h2>
              <button
                onClick={() => setMapEnlarged(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <XCircle className="w-6 h-6 text-gray-600" />
              </button>
            </div>

          <div className="flex-1 p-6 overflow-auto">
              {isMapAvailable ? (
                  <iframe
                      src={mapUrl} // <-- DYNAMIC URL
                      title={`Route ${code} Full Map`}
                      width="100%"
                      height="100%" // Set to 100% height to fill the modal body
                      style={{ border: 0 }}
                      allowFullScreen=""
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                  ></iframe>
              ) : (
                  <div className="bg-gray-50 border-2 border-dashed border-gray-300 h-full flex flex-col items-center justify-center text-gray-400">
                      <MapPin className="w-24 h-24 mb-4" />
                      <p className="text-2xl font-medium mb-2">Interactive Route Map</p>
                      <p className="text-sm">Map URL not found for route {code}</p>
                  </div>
              )}
          </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes slide-in {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
        .animate-slide-in {
          animation: slide-in 0.3s ease-out;
        }
      `}</style>
    </div>
  );
};
export default RouteDetailsPage;