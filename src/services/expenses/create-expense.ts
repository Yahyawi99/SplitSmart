import axios from "axios";
import type { CreateExpenseRequest } from "@/types/expense";

export async function createExpenseRequest(input: CreateExpenseRequest) {
  const response = await axios.post("/api/expenses", input);
  return response.data;
}
