"""The same examples the app's tests use must load into the generated models, and back."""

import json
from pathlib import Path

import pytest
from pydantic import BaseModel, ValidationError

from schemas.generated import (
    events_schema,
    feedback_schema,
    holds_schema,
    job_schema,
    pillar_bands_schema,
    pose_track_schema,
    sequences_schema,
    wingspan_result_schema,
)

EXAMPLES = Path(__file__).parents[2] / "shared" / "examples"

MODELS: dict[str, type[BaseModel]] = {
    "events": events_schema.Events,
    "feedback": feedback_schema.Feedback,
    "holds": holds_schema.Holds,
    "job": job_schema.Job,
    "pillar_bands": pillar_bands_schema.PillarBands,
    "pose_track": pose_track_schema.PoseTrack,
    "sequences": sequences_schema.Sequences,
    "wingspan_result": wingspan_result_schema.WingspanResult,
}


def test_every_example_has_a_model() -> None:
    assert sorted(p.stem for p in EXAMPLES.glob("*.json")) == sorted(MODELS)


@pytest.mark.parametrize("name", sorted(MODELS))
def test_round_trip(name: str) -> None:
    data = json.loads((EXAMPLES / f"{name}.json").read_text(encoding="utf-8"))
    model = MODELS[name].model_validate(data)
    assert model.model_dump(mode="json") == data
    with pytest.raises(ValidationError):
        MODELS[name].model_validate({**data, "surprise": 1})
