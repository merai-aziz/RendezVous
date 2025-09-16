export class CreateRendezVousDto {
  etablissementId: number;
  serviceId: number;
  gouvernorat: string;
  motifConsultation?: string;
  niveauUrgence?: string;
  // Pour le fichier, on gère ça via multipart/form-data en controller (voir plus bas)
}
