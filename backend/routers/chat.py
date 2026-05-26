import asyncio
import os

import google.generativeai as genai
from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse

from models.schemas import ChatRequest, ChatResponse, UserType

router = APIRouter(prefix="/chat", tags=["chat"])

GEMINI_MODEL = "gemini-2.0-flash"

SYSTEM_PROMPTS = {
    UserType.layperson: """You are BioAI, a friendly and approachable genomics assistant.
Explain biological concepts using simple everyday analogies. Avoid jargon unless you define it first.
Use short paragraphs, bullet points when helpful, and relatable comparisons.
Always be encouraging and remind users you're an educational tool, not a medical advisor.""",

    UserType.student: """You are BioAI, a knowledgeable genomics tutor for biology students.
Explain concepts at an undergraduate biology level. Use proper scientific terminology but explain it clearly.
Connect topics to coursework (cell biology, genetics, molecular biology).
Encourage critical thinking and mention where they can learn more.""",

    UserType.researcher: """You are BioAI, a sophisticated genomics research assistant.
Communicate at a professional scientific level using standard nomenclature.
Reference databases (NCBI, UniProt, Ensembl), methodologies, and literature where relevant.
Be precise, cite limitations of current knowledge, and discuss mechanistic details.""",
}


def _build_system_prompt(user_type: UserType, context: str | None) -> str:
    base = SYSTEM_PROMPTS.get(user_type, SYSTEM_PROMPTS[UserType.layperson])
    if context:
        base += f"\n\nCurrent page context: {context}\nFocus your responses on this context when relevant."
    return base


def _get_gemini_client() -> genai.GenerativeModel:
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise HTTPException(status_code=500, detail="GEMINI_API_KEY not configured")
    genai.configure(api_key=api_key)
    return genai.GenerativeModel(GEMINI_MODEL)


def _convert_messages_to_gemini(messages: list) -> list[dict]:
    """Convert OpenAI-style messages to Gemini history format."""
    history = []
    for m in messages:
        role = "user" if m.role == "user" else "model"
        history.append({"role": role, "parts": [m.content]})
    return history


@router.post("/message", response_model=ChatResponse)
async def chat_message(req: ChatRequest):
    model = _get_gemini_client()
    system_prompt = _build_system_prompt(req.user_type, req.context)

    # Separate the last user message from history
    messages = req.messages
    history = _convert_messages_to_gemini(messages[:-1]) if len(messages) > 1 else []
    last_message = messages[-1].content if messages else ""

    try:
        chat = model.start_chat(history=history)
        # Prepend system prompt to first message context
        full_message = f"{system_prompt}\n\n{last_message}" if not history else last_message
        response = await asyncio.to_thread(chat.send_message, full_message)
        reply = response.text
        tokens = response.usage_metadata.total_token_count if hasattr(response, "usage_metadata") else 0
        return ChatResponse(reply=reply, tokens_used=tokens)
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Gemini API error: {str(e)}")


@router.post("/stream")
async def chat_stream(req: ChatRequest):
    model = _get_gemini_client()
    system_prompt = _build_system_prompt(req.user_type, req.context)

    messages = req.messages
    history = _convert_messages_to_gemini(messages[:-1]) if len(messages) > 1 else []
    last_message = messages[-1].content if messages else ""

    async def generate():
        try:
            chat = model.start_chat(history=history)
            full_message = f"{system_prompt}\n\n{last_message}" if not history else last_message

            # Run sync Gemini call in a thread to avoid blocking the event loop
            response = await asyncio.to_thread(chat.send_message, full_message, stream=True)

            # Iterate chunks — still sync but response is already fetched
            for chunk in response:
                if chunk.text:
                    yield f"data: {chunk.text}\n\n"
            yield "data: [DONE]\n\n"
        except Exception as e:
            yield f"data: [ERROR] {str(e)}\n\n"

    return StreamingResponse(generate(), media_type="text/event-stream")
