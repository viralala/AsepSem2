import os
from typing import AsyncIterator

import anthropic
from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse

from models.schemas import ChatRequest, ChatResponse, UserType

router = APIRouter(prefix="/chat", tags=["chat"])

CLAUDE_MODEL = "claude-sonnet-4-20250514"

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


@router.post("/message", response_model=ChatResponse)
async def chat_message(req: ChatRequest):
    api_key = os.getenv("ANTHROPIC_API_KEY")
    if not api_key:
        raise HTTPException(status_code=500, detail="ANTHROPIC_API_KEY not configured")

    client = anthropic.Anthropic(api_key=api_key)
    system_prompt = _build_system_prompt(req.user_type, req.context)

    messages = [{"role": m.role, "content": m.content} for m in req.messages]

    try:
        response = client.messages.create(
            model=CLAUDE_MODEL,
            max_tokens=1024,
            system=system_prompt,
            messages=messages,
        )
        reply = response.content[0].text
        tokens = response.usage.input_tokens + response.usage.output_tokens
        return ChatResponse(reply=reply, tokens_used=tokens)
    except anthropic.APIError as e:
        raise HTTPException(status_code=502, detail=f"Claude API error: {str(e)}")


@router.post("/stream")
async def chat_stream(req: ChatRequest):
    api_key = os.getenv("ANTHROPIC_API_KEY")
    if not api_key:
        raise HTTPException(status_code=500, detail="ANTHROPIC_API_KEY not configured")

    client = anthropic.Anthropic(api_key=api_key)
    system_prompt = _build_system_prompt(req.user_type, req.context)
    messages = [{"role": m.role, "content": m.content} for m in req.messages]

    async def generate() -> AsyncIterator[str]:
        try:
            with client.messages.stream(
                model=CLAUDE_MODEL,
                max_tokens=1024,
                system=system_prompt,
                messages=messages,
            ) as stream:
                for text in stream.text_stream:
                    yield f"data: {text}\n\n"
            yield "data: [DONE]\n\n"
        except Exception as e:
            yield f"data: [ERROR] {str(e)}\n\n"

    return StreamingResponse(generate(), media_type="text/event-stream")
