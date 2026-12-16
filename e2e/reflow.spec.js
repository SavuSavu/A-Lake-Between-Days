import {test,expect} from '@playwright/test'

test('long reflections and controls reflow at double text size and generous spacing',async ({page})=>{
  await page.goto('/')
  await page.click('[data-tab=Connect]')
  await page.evaluate(async ()=>{
    await document.fonts.ready
    document.querySelector('#greeting p').textContent = 'A woman sits beside you at the long table, offering you a pickle almost as big as your thumb.'
    const sizes = [...document.querySelectorAll('header,header *,#scene *,#vitals *,#tabs *,#panel *')]
      .filter(el=>el instanceof HTMLElement).map(el=>[el,parseFloat(getComputedStyle(el).fontSize)])
    for (const [el,size] of sizes) el.style.fontSize = size*2+'px'
  })
  await page.addStyleTag({content:`* {line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important} p{margin-block-end:2em!important}`})
  const issues = await page.evaluate(()=>{
    const rect = s=>document.querySelector(s).getBoundingClientRect()
    const greeting = rect('#greeting p'), place = rect('#place')
    const bad = [...document.querySelectorAll('html,header,#scene,#greeting p,#place,#tabs,.activity,.status,button')]
      .filter(el=>el.scrollWidth>el.clientWidth+1).map(el=>[el.id||el.className,el.scrollWidth,el.clientWidth])
    if (greeting.bottom>place.top && greeting.right>place.left) bad.push('overlap')
    return bad
  })
  expect(issues).toEqual([])
  for (const button of await page.locator('#place button').all()) {
    await button.scrollIntoViewIfNeeded()
    expect(await button.evaluate(el=>{
      const box = el.getBoundingClientRect()
      return el.contains(document.elementFromPoint(box.x+box.width/2,box.y+box.height/2))
    })).toBe(true)
  }
})
