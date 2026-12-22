import{test,expect} from '@playwright/test';
test('la páfina de login carga correctamente',async({page})=>{
    await page.goto('http://localhost:5173/login');
    await expect(page.getByRole('heading',{name:'Iniciar sesión'})).toBeVisible();
    await expect(page.getByRole('button',{name:'Entrar'})).toBeVisible();
});