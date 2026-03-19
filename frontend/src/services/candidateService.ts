export interface CreateCandidatePayload {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  address?: string;
  education?: string;
  experience?: string;
  cv?: File | null;
}

export interface Candidate {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string | null;
  address?: string | null;
  education?: string | null;
  experience?: string | null;
  cvPath?: string | null;
  createdAt: string;
  updatedAt: string;
}

const API_BASE_URL = 'http://localhost:3010';

export async function createCandidate(data: CreateCandidatePayload) {
  const formData = new FormData();
  formData.append('firstName', data.firstName);
  formData.append('lastName', data.lastName);
  formData.append('email', data.email);
  if (data.phone) formData.append('phone', data.phone);
  if (data.address) formData.append('address', data.address);
  if (data.education) formData.append('education', data.education);
  if (data.experience) formData.append('experience', data.experience);
  if (data.cv) formData.append('cv', data.cv);

  const response = await fetch(`${API_BASE_URL}/api/candidates`, {
    method: 'POST',
    body: formData,
  });

  const json = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      (json && (json.message as string)) ||
      'No se pudo crear el candidato. Inténtalo de nuevo más tarde.';
    throw new Error(message);
  }

  return json;
}

export async function getCandidates(): Promise<Candidate[]> {
  const response = await fetch(`${API_BASE_URL}/api/candidates`);
  const json = await response.json();

  if (!response.ok) {
    const message =
      (json && (json.message as string)) ||
      'No se pudieron cargar los candidatos.';
    throw new Error(message);
  }

  return json as Candidate[];
}

