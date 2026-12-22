import json
from pathlib import Path

import pytest

from eval import run


def test_dummy_suite_prints_ranges_and_sample_sizes(capsys, tmp_path: Path) -> None:
    out = tmp_path / "numbers.json"
    run.main(["--suite", "dummy", "--json", str(out)])
    assert "| dummy | recall | 0.5 | 0.5 to 1 | 3 |" in capsys.readouterr().out
    assert json.loads(out.read_text())["dummy"][0]["n"] == 3


def test_refuses_test_data_inside_the_repo(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.delenv("ROK_EVAL_DATA", raising=False)
    with pytest.raises(SystemExit, match="outside the repo"):
        run.data_root("holds", str(run.REPO / "worker"))
    with pytest.raises(SystemExit, match="ROK_EVAL_DATA"):
        run.data_root("holds", None)


def test_says_which_step_adds_a_missing_suite() -> None:
    with pytest.raises(SystemExit, match="Step 22"):
        run.main(["--suite", "holds"])


def test_explains_a_missing_or_wrong_manifest(tmp_path: Path) -> None:
    with pytest.raises(SystemExit, match="No manifest"):
        run.run_suite(run.dummy, tmp_path)
    (tmp_path / "dummy").mkdir()
    (tmp_path / "dummy" / "manifest.json").write_text('{"suite": "holds", "cases": []}')
    with pytest.raises(SystemExit, match="at least one case"):
        run.run_suite(run.dummy, tmp_path)
