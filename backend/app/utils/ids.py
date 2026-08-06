from datetime import datetime


class CaseIDGenerator:
    counter = 1

    @classmethod
    def generate(cls) -> str:
        year = datetime.utcnow().year

        case_id = f"CC-{year}-{cls.counter:05d}"

        cls.counter += 1

        return case_id