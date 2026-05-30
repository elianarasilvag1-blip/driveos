export type VehicleStatus = "active" | "paused" | "emergency";

export type TrackingVehicle = {
  id: string;
  plate: string;
  model: string;
  status: VehicleStatus;
  instructor: string;
  student: string;
  timeRemaining: number;
  endTime: string;
  lessonType: string;
  lat: number;
  lng: number;
  heading: number;
};

export type LessonDetails = {
  student: string;
  instructor: string;
  vehicle: string;
  plate: string;
  lessonType: string;
  status: string;
  timeRemaining: number;
  endTime: string;
  startTime: string;
  metrics: {
    avgSpeed: number;
    errors: number;
    turns: number;
    brakes: number;
    routeProgress: number;
  };
};

export type FilterStatus = "all" | "active" | "paused" | "emergency";
