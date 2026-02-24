//Prediction= yhden ottelun tiedot
export type Prediction = {
    id: number;
    start_date: string;
  
    federation?: string;
    competition_name?: string;
  
    home_team: string;
    away_team: string;
  
    market?: string;
    prediction?: string; // Esim. "Home win", "Over 2.5 goals", "Draw", jne.
  
    probabilities?: Record<string, number>; // Maksullinen osa... 
    odds?: Record<string, number>; //kertoimet, joita käytetään implied probabilityyn
  
    is_expired?: boolean;
  };
  
  // API:sta palautuva data Kertoimet peleihin jne.
  export type PredictionsResponse = {
    data: Prediction[];
    errors?: Record<string, string>;
  };