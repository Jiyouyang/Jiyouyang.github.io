"""Exercise the real builder in a disposable copy, never the published files."""
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]


class EditionTest(unittest.TestCase):
    def test_sync(self):
        with tempfile.TemporaryDirectory() as directory:
            site = Path(directory)
            for relative in ('tools/build-editions.py', 'scripts/theme-effects.js',
                             'scripts/resource-catalog.js', 'site.webmanifest', 'sw.js',
                             'index.html'):
                (site / relative).parent.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(ROOT / relative, site / relative)

            def run(*args, expected=0):
                result = subprocess.run([sys.executable, 'tools/build-editions.py', *args],
                                        cwd=site, capture_output=True, text=True)
                self.assertEqual(result.returncode, expected, result.stdout + result.stderr)
                return result.stdout

            def snapshot():
                return {p: (p.read_bytes(), p.stat().st_mtime_ns)
                        for p in site.rglob('*') if p.is_file()}

            run('--check', expected=1)
            self.assertFalse((site / 'no-glass').exists())
            run()
            plain = site / 'no-glass/index.html'
            glass = site / 'liquid-glass/index.html'
            for asset in ('liquid-glass.css', 'data-jy-glass-effects', 'uiui-glass.js'):
                self.assertNotIn(asset, plain.read_text(encoding='utf-8'))
                self.assertIn(asset, glass.read_text(encoding='utf-8'))

            plain_worker = plain.with_name('sw.js').read_text()
            glass_worker = glass.with_name('sw.js').read_text()
            self.assertNotIn('// glass-only', plain_worker)
            for asset in ('ipr-webgl.js', 'glass.wasm', 'glass.glsl', 'uiui-tabbar.js', 'uiui-controls.js', 'tabbar.js', 'tabbar.wasm'):
                self.assertNotIn(asset, plain_worker)
                self.assertIn(asset, glass_worker)
            manual = plain.with_name('manual.html')
            manual.write_bytes(b'keep')
            clean = snapshot()
            run()
            self.assertEqual(snapshot(), clean)
            obsolete = glass.with_name('obsolete.html')
            obsolete.write_bytes(glass.read_bytes())
            plain.unlink()
            glass.write_bytes(b'outdated')
            dirty = snapshot()
            report = run('--check', expected=1)
            for page in (obsolete, plain, glass):
                self.assertIn(str(page.relative_to(site)), report)
            self.assertEqual(snapshot(), dirty)
            run()
            run('--check')
            self.assertEqual({p: data for p, (data, _) in snapshot().items()},
                             {p: data for p, (data, _) in clean.items()})


if __name__ == '__main__':
    unittest.main()
