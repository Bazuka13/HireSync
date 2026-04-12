# app/core/llm_factory.py
"""
LLM Factory
===========
Central router that dispenses the correct LangChain LLM object
based on a model_tier string from the user's agent configuration.

Tiers:
  fast      → llama-3.1-8b-instant   (Groq)   — High volume, low cost
  balanced  → llama-3.3-70b-versatile (Groq)  — Standard hiring
  precision → deepseek-r1-distill-llama-70b (Groq) — Senior/executive hires
              Falls back to gpt-4o if OPENAI_API_KEY is set and valid

No external packages beyond langchain_groq are required for fast/balanced/precision.
"""

import os
from langchain_groq import ChatGroq


# ── Groq model map ──────────────────────────────────────────────────────────
GROQ_MODELS = {
    "fast":      "llama-3.1-8b-instant",         # ~50 tok/s, cheapest
    "balanced":  "llama-3.3-70b-versatile",       # excellent quality, still fast
    "precision": "deepseek-r1-distill-llama-70b", # deep reasoning, chain-of-thought
}


def get_llm_for_agent(model_tier: str = "fast", temperature: float = 0.0):
    """
    Returns the correct LangChain LLM object for the given model_tier.

    Parameters
    ----------
    model_tier : str
        One of 'fast', 'balanced', or 'precision'.  Case-insensitive.
    temperature : float
        LLM temperature (0.0 → deterministic).

    Returns
    -------
    LangChain BaseChatModel
    """
    tier = (model_tier or "fast").strip().lower()

    # ── Precision tier: try OpenAI first, fall back to Groq DeepSeek ──
    if tier == "precision":
        openai_key = os.getenv("OPENAI_API_KEY", "").strip()
        if openai_key and not openai_key.startswith("sk-..."):
            try:
                from langchain_openai import ChatOpenAI
                return ChatOpenAI(model="gpt-4o", temperature=temperature)
            except Exception as e:
                print(f"[LLM Factory] OpenAI unavailable ({e}), falling back to DeepSeek-R1.")

        # Groq DeepSeek-R1 as the precision fallback (no extra API key)
        return ChatGroq(
            model=GROQ_MODELS["precision"],
            temperature=temperature,
        )

    # ── Fast / Balanced (and any unknown tier) → Groq ──
    groq_model = GROQ_MODELS.get(tier, GROQ_MODELS["fast"])
    print(f"[LLM Factory] Dispensing '{tier}' -> '{groq_model}'")
    return ChatGroq(model=groq_model, temperature=temperature)


def get_tier_display_name(model_tier: str) -> str:
    """Human-readable model name for logging / API responses."""
    tier = (model_tier or "fast").strip().lower()
    openai_key = os.getenv("OPENAI_API_KEY", "").strip()
    if tier == "precision" and openai_key and not openai_key.startswith("sk-..."):
        return "GPT-4o (OpenAI)"
    return {
        "fast":      "Llama 3.1 8B (Groq)",
        "balanced":  "Llama 3.3 70B (Groq)",
        "precision": "DeepSeek-R1 70B (Groq)",
    }.get(tier, "Llama 3.1 8B (Groq)")
