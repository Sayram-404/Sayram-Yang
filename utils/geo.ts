import * as THREE from 'three';
import { City } from '../types';

export const CLOUD_ROTATION_SPEED = 0.0005;
export const EARTH_RADIUS = 2;

/**
 * Converts Latitude and Longitude to a 3D Vector3 on a sphere.
 */
export const latLongToVector3 = (lat: number, lng: number, radius: number): THREE.Vector3 => {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);

  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);

  return new THREE.Vector3(x, y, z);
};

/**
 * Converts a 3D Vector3 on a unit sphere to Latitude and Longitude.
 */
export const vector3ToLatLong = (vector: THREE.Vector3): { lat: number; lng: number } => {
  const normalized = vector.clone().normalize();
  
  const lat = 90 - (Math.acos(normalized.y) * 180) / Math.PI;
  const lng = ((Math.atan2(normalized.z, -normalized.x) * 180) / Math.PI) - 180;
  
  // Correction for -180 to 180 range if needed, though the math usually handles it.
  return { lat, lng };
};

export const MAJOR_CITIES: City[] = [
  { names: { en: "Beijing", "zh-CN": "北京" }, lat: 39.9042, lng: 116.4074 },
  { names: { en: "Shanghai", "zh-CN": "上海" }, lat: 31.2304, lng: 121.4737 },
  { names: { en: "Guangzhou", "zh-CN": "广州" }, lat: 23.1291, lng: 113.2644 },
  { names: { en: "Hong Kong", "zh-CN": "香港" }, lat: 22.3193, lng: 114.1694 },
  { names: { en: "Tokyo", "zh-CN": "东京" }, lat: 35.6762, lng: 139.6503 },
  { names: { en: "New York", "zh-CN": "纽约" }, lat: 40.7128, lng: -74.0060 },
  { names: { en: "Los Angeles", "zh-CN": "洛杉矶" }, lat: 34.0522, lng: -118.2437 },
  { names: { en: "San Francisco", "zh-CN": "旧金山" }, lat: 37.7749, lng: -122.4194 },
  { names: { en: "Chicago", "zh-CN": "芝加哥" }, lat: 41.8781, lng: -87.6298 },
  { names: { en: "Washington D.C.", "zh-CN": "华盛顿" }, lat: 38.9072, lng: -77.0369 },
  { names: { en: "London", "zh-CN": "伦敦" }, lat: 51.5074, lng: -0.1278 },
  { names: { en: "Paris", "zh-CN": "巴黎" }, lat: 48.8566, lng: 2.3522 },
  { names: { en: "Berlin", "zh-CN": "柏林" }, lat: 52.5200, lng: 13.4050 },
  { names: { en: "Moscow", "zh-CN": "莫斯科" }, lat: 55.7558, lng: 37.6173 },
  { names: { en: "Sydney", "zh-CN": "悉尼" }, lat: -33.8688, lng: 151.2093 },
  { names: { en: "Rio de Janeiro", "zh-CN": "里约热内卢" }, lat: -22.9068, lng: -43.1729 },
  { names: { en: "Cairo", "zh-CN": "开罗" }, lat: 30.0444, lng: 31.2357 },
  { names: { en: "Mumbai", "zh-CN": "孟买" }, lat: 19.0760, lng: 72.8777 },
  { names: { en: "Dubai", "zh-CN": "迪拜" }, lat: 25.2048, lng: 55.2708 },
  { names: { en: "Singapore", "zh-CN": "新加坡" }, lat: 1.3521, lng: 103.8198 }
];