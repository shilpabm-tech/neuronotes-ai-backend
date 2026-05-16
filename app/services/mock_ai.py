"""
app/services/mock_ai.py
========================
Simulated AI responses for every feature.

These functions return rich, realistic-looking data that makes the
demo feel production-ready.  Each function has a clear comment showing
exactly how to replace the mock with a real Gemini / OpenAI call.

Design principle: the response *shape* stays the same whether you use
mock data or a real LLM — the frontend never needs to change.
"""

import random
import re
from collections import Counter


# ===========================================================================
# SUMMARIZE
# ===========================================================================

_SUMMARY_POOL = [
    [
        "The note introduces a multi-faceted topic with concrete examples and structured thinking.",
        "Key concepts are organised into actionable points with clear logical progression.",
        "The author demonstrates strong awareness of current trends and second-order implications.",
        "Ideas connect coherently, forming an emergent intellectual framework worth expanding.",
        "The content signals deep domain knowledge combined with an original perspective.",
    ],
    [
        "This note captures a high-density brainstorming session with strong creative momentum.",
        "Multiple viable directions are explored with implicit pros and cons for each path.",
        "There is consistent emphasis on practical execution and real-world validation loops.",
        "Resource allocation and prioritisation are recurring sub-themes throughout the note.",
        "Overall signal: high potential for follow-through — the thinking is unusually concrete.",
    ],
    [
        "The material reflects structured learning intent with clearly defined milestones.",
        "Progress indicators suggest accountability and self-directed discipline in the author.",
        "Key references point to authoritative, high-signal sources — good epistemic hygiene.",
        "The learning path is sequenced logically from foundational concepts to advanced topics.",
        "Estimated time-to-mastery: 3–6 months with consistent daily practice of ~1–2 hours.",
    ],
    [
        "The note outlines a strategic framework with both short-term tactics and long-term vision.",
        "Risk factors are acknowledged but not dwelt upon — a healthy bias toward action.",
        "The author identifies leverage points where small inputs produce disproportionate outputs.",
        "Connections to adjacent domains suggest cross-disciplinary thinking — a rare strength.",
        "This note would benefit from a concrete 'next action' appended at the bottom.",
    ],
]

_INSIGHT_POOL = [
    ["🎯 Strong strategic clarity", "💡 High idea density per paragraph",
     "📈 Growth-oriented mindset", "⚡ Action bias detected"],
    ["🔍 Deep research signals", "🧠 Systems-level thinking",
     "🌐 Cross-domain connections", "🚀 Execution-ready framing"],
    ["📚 Structured learning path", "✅ Milestone-driven accountability",
     "🔗 Strong source quality", "⏱ Realistic timeline"],
    ["🏗 Architecture thinking", "🎲 Risk-aware but optimistic",
     "🔄 Iterative improvement mindset", "💎 High idea-to-word ratio"],
]


def summarize(text: str) -> dict:
    """
    Return bullet-point summary + insights for the given text.

    ── Replace with Gemini ──────────────────────────────────────────────────
    import google.generativeai as genai
    genai.configure(api_key=os.environ["GEMINI_API_KEY"])
    model  = genai.GenerativeModel("gemini-pro")
    prompt = (
        "Summarise the following note into exactly 5 concise bullet points. "
        "Then list 4 short insight tags (emoji + label). "
        "Respond in JSON: {bullets: [...], insights: [...]}\\n\\n" + text
    )
    resp = model.generate_content(prompt)
    return json.loads(resp.text)
    ─────────────────────────────────────────────────────────────────────────
    """
    word_count = len(text.split())
    bullets    = random.choice(_SUMMARY_POOL)
    insights   = random.choice(_INSIGHT_POOL)
    return {
        "bullets":    bullets,
        "insights":   insights,
        "word_count": word_count,
    }


# ===========================================================================
# QUERY
# ===========================================================================

_QUERY_RESPONSES = [
    (
        "Based on your notes, the pattern that emerges most clearly is the interplay between "
        "structured learning and opportunistic discovery. Your thinking consistently returns to "
        "the question of leverage — where focused effort produces outsized, compounding results. "
        "This is not accidental; it reflects a mental model that prioritises systems over goals."
    ),
    (
        "Your notes collectively describe a transition from consumer to creator mindset. "
        "The recurring theme is building durable skills that compound over time rather than "
        "chasing short-term wins. Notably, you reference multiple authoritative sources, which "
        "suggests a preference for first-principles understanding over surface-level knowledge."
    ),
    (
        "Reading across your notes reveals a strategic tension: you recognise the value of "
        "deep focus, yet the breadth of topics suggests an explorer instinct. The most "
        "productive path is likely a 'T-shaped' approach — broad awareness with one area of "
        "genuine depth that serves as your unique anchor and differentiator."
    ),
    (
        "The question touches on a theme that runs through several of your notes: how small, "
        "consistent actions compound into disproportionate outcomes over 6–18 months. "
        "Your notes suggest you already know the answer intellectually — the challenge is "
        "translating that knowledge into a repeatable daily practice."
    ),
    (
        "Synthesising your notes on this topic, the key insight is that the 'obvious' answer "
        "is usually wrong because it ignores second-order effects. Your notes implicitly flag "
        "this multiple times. The stronger move is to optimise for optionality in the short "
        "term, then double down once signal clarity emerges around month 3–4."
    ),
]


def query(question: str, context: str, note_count: int) -> dict:
    """
    Answer a question using the notes context.

    ── Replace with OpenAI ─────────────────────────────────────────────────
    from openai import OpenAI
    client = OpenAI(api_key=os.environ["OPENAI_API_KEY"])
    resp = client.chat.completions.create(
        model="gpt-4o",
        messages=[
            {"role": "system", "content": "You are a helpful AI assistant that answers questions based on the user's personal notes."},
            {"role": "user",   "content": f"Notes context:\n{context}\n\nQuestion: {question}"}
        ]
    )
    answer = resp.choices[0].message.content
    ─────────────────────────────────────────────────────────────────────────
    """
    answer     = random.choice(_QUERY_RESPONSES)
    confidence = random.choice(["high", "high", "medium"])   # bias toward high
    return {
        "answer":           answer,
        "referenced_notes": note_count,
        "confidence":       confidence,
        "question":         question,
    }


# ===========================================================================
# IDEA GRAPH
# ===========================================================================

_DEFAULT_KEYWORDS = [
    "AI", "Machine Learning", "Strategy", "Productivity", "Systems",
    "Innovation", "Data", "Learning", "Growth", "Ideas",
    "Design", "Code", "Future", "Vision", "Execution",
]

_COLORS = ["#3b82f6", "#a855f7", "#22d3ee", "#10b981", "#f59e0b", "#ec4899"]

_STOPWORDS = {
    "the","a","an","is","in","on","at","to","for","of","and","or","but",
    "with","this","that","are","was","be","have","it","not","from","by",
    "as","you","we","can","will","your","our","its","they","them","their",
    "i","my","me","do","did","been","has","had","were","so","if","he","she",
    "his","her","which","who","what","when","where","how","than","then",
}


def _extract_keywords(text: str, n: int = 12) -> list[str]:
    """Pull the top-N content words from raw text."""
    words = re.sub(r"[^a-z\s]", "", text.lower()).split()
    words = [w for w in words if len(w) > 3 and w not in _STOPWORDS]
    freq  = Counter(words)
    top   = [w.capitalize() for w, _ in freq.most_common(n)]
    return top if len(top) >= 5 else _DEFAULT_KEYWORDS[:n]


def idea_graph(all_text: str) -> dict:
    """
    Build a list of keyword nodes and random weighted edges.

    The frontend renders these with its existing Canvas animation — no
    changes needed on the frontend side.

    ── Replace with Gemini ──────────────────────────────────────────────────
    prompt = (
        "Extract 12 key concepts from the text below. "
        "Return JSON: {keywords: ['Concept1', ...]}\\n\\n" + all_text
    )
    # parse resp and use the keywords list
    ─────────────────────────────────────────────────────────────────────────
    """
    keywords = _extract_keywords(all_text)

    nodes = [
        {
            "id":    i,
            "label": kw,
            "size":  random.randint(18, 34),
            "color": _COLORS[i % len(_COLORS)],
        }
        for i, kw in enumerate(keywords)
    ]

    # Create 1–3 connections per node
    edges_set: set[tuple] = set()
    edges: list[dict] = []
    for i in range(len(nodes)):
        for _ in range(random.randint(1, 3)):
            j = random.randint(0, len(nodes) - 1)
            if j != i:
                pair = (min(i, j), max(i, j))
                if pair not in edges_set:
                    edges_set.add(pair)
                    edges.append({
                        "source":   pair[0],
                        "target":   pair[1],
                        "strength": round(random.uniform(0.3, 1.0), 2),
                    })

    return {"nodes": nodes, "edges": edges}


# ===========================================================================
# DECISION MODE
# ===========================================================================

_PROS_A_POOL = [
    "Higher growth potential and asymmetric upside",
    "Full creative ownership and autonomy",
    "Faster skill compounding through real-world execution",
    "Ability to build an unfair advantage over time",
    "Direct correlation between effort and reward",
]
_CONS_A_POOL = [
    "Higher risk and income variance",
    "Requires significant self-discipline and motivation",
    "Slower initial feedback loops",
    "Resource constraints in early phases",
    "Isolation without a structured team environment",
]
_PROS_B_POOL = [
    "Stable income with predictable career trajectory",
    "Structured mentorship and professional network access",
    "Immediate peer collaboration and osmotic learning",
    "Lower personal financial risk exposure",
    "Credentialing and brand association benefits",
]
_CONS_B_POOL = [
    "Opportunity cost — limited upside ceiling",
    "Less autonomy in work direction and pace",
    "Institutional bureaucracy can slow execution",
    "Skill development tied to employer priorities",
    "Career progression depends on internal politics",
]

_ANALYSIS_TEMPLATE = (
    "Based on a multi-dimensional analysis across growth potential, risk tolerance, "
    "financial return, and stability — **{winner}** scores **{score}/100** overall. "
    "The decision hinges on your time horizon and execution confidence. "
    "If you have strong self-direction and a 12–18 month runway, **{option_a}** offers "
    "asymmetric upside. If you value credential signalling and structured progression, "
    "**{option_b}** provides lower-variance outcomes. Neither is universally correct — "
    "the optimal choice aligns with your unique constraints and long-term north star."
)


def decision_mode(option_a: str, option_b: str, context: str) -> dict:
    """
    Compare two options and return a structured analysis.

    ── Replace with Gemini ──────────────────────────────────────────────────
    prompt = f'''
    Compare these two options:
    A: {option_a}
    B: {option_b}
    Context: {context}

    Return JSON:
    {{
      score_a: int (0-100),
      score_b: int (0-100),
      pros_a: [str, str, str],
      cons_a: [str, str, str],
      pros_b: [str, str, str],
      cons_b: [str, str, str],
      metrics: {{ growth_potential: {{a:int, b:int}}, ... }},
      analysis: str
    }}
    '''
    ─────────────────────────────────────────────────────────────────────────
    """
    score_a = random.randint(55, 80)
    score_b = random.randint(45, 75)
    winner  = option_a if score_a >= score_b else option_b

    metrics = {
        "growth_potential": {"a": random.randint(60, 95), "b": random.randint(30, 70)},
        "risk_level":       {"a": random.randint(40, 80), "b": random.randint(15, 45)},
        "financial_return": {"a": random.randint(55, 90), "b": random.randint(30, 65)},
        "stability":        {"a": random.randint(15, 40), "b": random.randint(55, 85)},
    }

    analysis = _ANALYSIS_TEMPLATE.format(
        winner=winner,
        score=max(score_a, score_b),
        option_a=option_a,
        option_b=option_b,
    )

    return {
        "option_a": {
            "name":    option_a,
            "score":   score_a,
            "pros":    random.sample(_PROS_A_POOL,  3),
            "cons":    random.sample(_CONS_A_POOL,  3),
            "metrics": {k: v["a"] for k, v in metrics.items()},
        },
        "option_b": {
            "name":    option_b,
            "score":   score_b,
            "pros":    random.sample(_PROS_B_POOL,  3),
            "cons":    random.sample(_CONS_B_POOL,  3),
            "metrics": {k: v["b"] for k, v in metrics.items()},
        },
        "winner":   winner,
        "metrics":  metrics,
        "analysis": analysis,
    }


# ===========================================================================
# FUTURE SIMULATOR
# ===========================================================================

def future_simulator(goal: str, context: str) -> dict:
    """
    Simulate 1-month, 6-month, and 1-year outcomes for a goal.

    ── Replace with Gemini ──────────────────────────────────────────────────
    prompt = f'''
    Simulate the future trajectory for this goal: {goal}
    Context: {context}

    Return JSON with three time periods: 1 Month, 6 Months, 1 Year.
    Each should have: period, title, description, milestones (list), growth (0-100)
    '''
    ─────────────────────────────────────────────────────────────────────────
    """
    timeline = [
        {
            "period":      "1 Month",
            "color":       "#60a5fa",
            "dot_color":   "#3b82f6",
            "title":       f"Foundation Phase: {goal}",
            "description": (
                f"You commit to consistent daily practice toward '{goal}'. "
                "Resources are researched and curated into a learning system. "
                "The curve is steep but manageable — first small wins begin "
                "appearing and compounding your motivation significantly."
            ),
            "milestones":  ["Daily Practice Established", "Resource System Built",
                            "Community Joined", "First Milestone Hit"],
            "growth":      random.randint(20, 30),
        },
        {
            "period":      "6 Months",
            "color":       "#c084fc",
            "dot_color":   "#a855f7",
            "title":       f"Growth Inflection: {goal} → Real Results",
            "description": (
                "Skills crystallise into genuine, demonstrable capability. "
                "You can solve real problems and produce tangible output. "
                "Your network has expanded significantly through consistent visibility. "
                "Opportunities you couldn't have imagined 6 months ago start appearing."
            ),
            "milestones":  ["Portfolio Built", "Network +50 People",
                            "First Paid Opportunity", "Skill Compound Effect"],
            "growth":      random.randint(55, 75),
        },
        {
            "period":      "1 Year",
            "color":       "#34d399",
            "dot_color":   "#10b981",
            "title":       f"Mastery Horizon: {goal} → High Impact",
            "description": (
                f"You are now in the top 10% of practitioners in this space. "
                "Doors that were previously invisible have opened. Income potential "
                "has shifted materially. You are recognised as an expert by peers and "
                "actively sought out for advice, collaboration, and speaking."
            ),
            "milestones":  ["Expert Status Achieved", "Income +40–60%",
                            "Speaking / Teaching Invited", "Mentorship Role",
                            "New Category Created"],
            "growth":      random.randint(85, 97),
        },
    ]

    return {"goal": goal, "timeline": timeline}


# ===========================================================================
# DEBATE MODE
# ===========================================================================

_FOR_POOL = [
    "Enables greater work-life balance and genuine personal autonomy",
    "Eliminates unproductive commute time — average 52 minutes/day reclaimed",
    "Unlocks access to a global talent pool without geographic restrictions",
    "Research shows 13% productivity increase in focused, deep work contexts",
    "Reduces office overhead costs significantly for companies of all sizes",
    "Environmental impact: fewer commuters means meaningfully lower carbon footprint",
    "Asynchronous work patterns allow optimal personal energy management",
    "Empowers neurodivergent individuals who thrive outside traditional office environments",
]

_AGAINST_POOL = [
    "High-bandwidth creative collaboration and spontaneous ideation happen best in-person",
    "Junior employees lose critical mentorship and osmotic learning from senior peers",
    "Home environments blur psychological work-life boundaries, increasing burnout risk",
    "Building deep trust and shared company culture is structurally harder virtually",
    "Accountability gaps emerge in remote settings without strong management systems",
    "Social isolation increases reported loneliness by up to 29% in remote workers",
    "Coordination overhead rises sharply for cross-functional, time-sensitive projects",
    "Career visibility and promotion velocity tend to be lower for remote employees",
]

_CONCLUSION_TEMPLATE = (
    "The debate around \"{topic}\" reveals a classic tension between individual "
    "optimisation and collective coordination. Neither extreme is universally correct — "
    "the optimal solution is highly context-dependent and almost certainly a hybrid. "
    "High-trust, high-skill teams may thrive in distributed models. Teams in early "
    "formation or engaged in complex, creative work benefit from physical proximity. "
    "The organisations that master this balance — intentional async communication "
    "plus protected synchronous time for work that truly requires presence — will "
    "define the next decade of competitive advantage."
)


def debate_mode(topic: str, context: str) -> dict:
    """
    Generate balanced for / against arguments and a nuanced conclusion.

    ── Replace with Gemini ──────────────────────────────────────────────────
    prompt = f'''
    Generate a balanced debate on: {topic}
    Context: {context}

    Return JSON:
    {{
      for_side: str,
      against_side: str,
      for_points: [str x4],
      against_points: [str x4],
      conclusion: str
    }}
    '''
    ─────────────────────────────────────────────────────────────────────────
    """
    parts = topic.split(" vs ")
    for_side     = parts[0].strip() if len(parts) >= 2 else topic
    against_side = parts[1].strip() if len(parts) >= 2 else "Opposition"

    for_points     = random.sample(_FOR_POOL,     4)
    against_points = random.sample(_AGAINST_POOL, 4)
    conclusion     = _CONCLUSION_TEMPLATE.format(topic=topic)

    return {
        "topic":   topic,
        "for": {
            "side":   for_side,
            "points": for_points,
        },
        "against": {
            "side":   against_side,
            "points": against_points,
        },
        "conclusion": conclusion,
    }
