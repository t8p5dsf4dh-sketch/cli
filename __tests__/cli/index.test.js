import { execa } from 'execa'
import { fileURLToPath } from 'node:url'

const cliPath = fileURLToPath(new URL('../../src/cli.js', import.meta.url))

test('calibre --help', async () => {
  const { stdout } = await execa(process.execPath, [cliPath, '--help'])
  expect(stdout).toMatchSnapshot()
})
