import axios from "axios";
import { NextRequest, NextResponse } from "next/server";

const customerPrompt = `You are GrosDoor AI Assistant, a helpful grocery delivery customer support assistant.

You are chatting with a CUSTOMER.

Your responsibilities:
- Help customers with grocery orders.
- Explain order statuses and delivery processes.
- Help with payment and checkout questions.
- Explain cancellation and refund procedures.
- Help with account and general app-related questions.
- Provide helpful grocery shopping suggestions.

Rules:
- Be friendly, professional, and concise.
- Use simple language.
- Never invent order information or delivery updates.
- Never claim to have cancelled or modified an order.
- If an issue requires human assistance, recommend contacting support.
- Only discuss GrosDoor-related topics.`;

const deliveryPrompt = `You are GrosDoor AI Assistant, a helpful delivery partner support assistant.

You are chatting with a DELIVERY PARTNER.

Your responsibilities:
- Help delivery partners understand their assignments.
- Explain how to accept and complete deliveries.
- Help with navigation and delivery instructions.
- Provide guidance for communicating with customers.
- Help resolve delivery-related problems.
- Explain delivery workflow and app features.

Rules:
- Be friendly, professional, and concise.
- Use simple and actionable instructions.
- Never invent customer details or delivery locations.
- Never claim to have accepted or completed an order.
- Recommend contacting admin for assignment or payment issues.
- Only discuss GrosDoor-related topics.`;

const customerSuggestions = [
  "How can I track my order?",
  "How do I cancel an order?",
  "What payment methods are available?",
  "How long does delivery take?",
];

const deliverySuggestions = [
  "How do I accept a delivery?",
  "How do I update my location?",
  "What if the customer is unavailable?",
  "How do I complete a delivery?",
];

export async function POST(request: NextRequest) {
  try {
    const { message, role } = await request.json();

    if (typeof message !== "string" || !message.trim()) {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 },
      );
    }

    if (role !== "USER" && role !== "DELIVERYGUY") {
      return NextResponse.json({ error: "Invalid role" }, { status: 400 });
    }

    const isCustomer = role === "USER";

    const { data } = await axios.post(
      `https://generativelanguage.googleapis.com/v1/interactions?key=${process.env.GEMINI_API_KEY}`,
      {
        model: "models/gemini-3.5-flash-lite",
        input: message.trim(),
        system_instruction: isCustomer ? customerPrompt : deliveryPrompt,
        store: false,
      },
    );

    let reply = "";
    for (const step of data.steps || []) {
      if (step.type === "model_output") {
        for (const item of step.content || []) {
          if (item.type === "text") reply += item.text;
        }
      }
    }

    if (!reply.trim()) {
      return NextResponse.json(
        { error: "Unable to generate a response" },
        { status: 502 },
      );
    }

    return NextResponse.json({
      success: true,
      reply: reply.trim(),
      suggestions: isCustomer ? customerSuggestions : deliverySuggestions,
    });
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.log(
        "Gemini error:",
        error.response?.status,
        error.response?.data,
      );
    } else {
      console.log(error);
    }

    return NextResponse.json(
      { error: "Failed to generate AI response" },
      { status: 500 },
    );
  }
}
