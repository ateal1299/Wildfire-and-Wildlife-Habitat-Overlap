# Wildfire and Wildlife Habitat Overlap

### Northwest Colorado | Interactive WebGIS Application

**Developed by:** Ashley Teal  
**University:** University of Wyoming  
**Date:** December 2026

## Project Overview

This interactive web mapping application was developed to explore the spatial relationship between historical wildfire perimeters and elk and mule deer winter ranges within the Colorado Parks and Wildlife Northwest Region.

The application allows users to explore wildfire history from 2020–2026 and better understand the extent to which wildfire perimeters overlap mapped wildlife winter ranges. The intended audience includes wildlife managers, natural resource professionals, researchers, and members of the public interested in wildfire and wildlife habitat.

## Application Features

- Interactive map with five selectable spatial layers
- Wildfire filtering by discovery year
- Wildfire search by incident name
- Color-coded wildfire perimeters
- Interactive wildfire and habitat popups
- Wildfire acreage and habitat overlap percentages
- Dynamic acreage summary statistics
- Toggleable wildfire name labels
- Reset map extent functionality

## Data Sources

- National Interagency Fire Center (NIFC) – WFIGS Interagency Fire Perimeters
- Colorado Parks and Wildlife (CPW) – Elk Winter Range
- Colorado Parks and Wildlife (CPW) – Mule Deer Winter Range
- Colorado Parks and Wildlife (CPW) – Administrative Region Boundaries
- OpenStreetMap – Basemap

## Methods

Spatial analysis and data preparation were completed using ArcGIS Pro. Wildfire perimeters and wildlife winter range layers were clipped to the CPW Northwest Region. Habitat layers were dissolved, and spatial intersections were performed to determine the acreage of each wildlife winter range overlapping individual wildfire perimeters.

Acreage calculations were completed using geodesic area measurements. The resulting spatial datasets were exported as GeoJSON files for integration into the web mapping application.

## Software and Technologies

- ArcGIS Pro
- Visual Studio Code
- Leaflet JavaScript API
- HTML
- CSS
- JavaScript
- GeoJSON
- GitHub Pages

JavaScript loops, functions, conditional statements, and event listeners were incorporated throughout the application to support interactive mapping, data filtering, search functionality, and dynamic acreage calculations.

## Data Limitations

- Wildfire acreage calculations are limited to areas within the CPW Northwest Region.
- Wildfire colors represent discovery year, not burn severity.
- Cumulative wildfire acreage may include areas burned more than once.
- Mapped habitat overlap does not necessarily indicate habitat loss or changes in habitat quality.
- Winter range datasets represent mapped habitat rather than annual habitat conditions.
- Elk and mule deer winter ranges may overlap one another.
- Available wildfire records may not represent every wildfire that occurred within the study area.

## Project Purpose

This application was developed as a final academic project to demonstrate the integration of spatial analysis, web mapping APIs, and programming techniques within a natural resource management application.

The application is intended for educational and exploratory purposes and is not an official Colorado Parks and Wildlife management tool.
