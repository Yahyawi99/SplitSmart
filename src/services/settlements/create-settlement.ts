import axios from "axios";
import type { CreateSettlementRequest } from "@/types/settlement";

export async function createSettlementRequest(input: CreateSettlementRequest) {
  const response = await axios.post("/api/settlements", input);
  return response.data;
}
