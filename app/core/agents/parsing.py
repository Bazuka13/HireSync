"""
Parsing Agent
=============
Extracts structured data from resumes using PyMuPDF, pdfplumber,
and LLM fallback for non-standard formats.
"""


class ParsingAgent:
    """Resume parsing agent."""

    def parse(self, file_path: str) -> dict:
        """
        Parse a resume file and return structured data.
        
        Returns:
            dict with keys: name, email, phone, location,
            education, experience, skills, raw_text
        """
        # TODO: Implement multi-strategy parsing
        # 1. Try PyMuPDF for clean PDFs
        # 2. Fall back to pdfplumber for complex layouts
        # 3. Use LLM fallback for non-standard formats
        raise NotImplementedError("Parsing agent not yet implemented")
