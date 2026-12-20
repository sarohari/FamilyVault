import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import App from './App';

const pdfDownload = vi.hoisted(() => vi.fn(async () => {}));
vi.mock('./pdf/download', () => ({ downloadR1Pdf: pdfDownload }));

beforeEach(() => {
  vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:synthetic');
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); pdfDownload.mockClear(); });

function addBank(name = 'Example Bank') {
  fireEvent.click(screen.getByRole('button', { name: 'Add bank account' }));
  fireEvent.change(screen.getByLabelText('Institution name'), { target: { value: name } });
  fireEvent.change(screen.getByLabelText('Account number'), { target: { value: '001234' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save record' }));
}

function addLoan() {
  fireEvent.click(screen.getByRole('tab', { name: 'Loans' }));
  fireEvent.click(screen.getByRole('button', { name: 'Add loan' }));
  fireEvent.change(screen.getByLabelText('Lender name'), { target: { value: 'Example Lender' } });
  fireEvent.change(screen.getByLabelText('Loan name'), { target: { value: 'Example Loan' } });
  fireEvent.change(screen.getByLabelText('Loan number'), { target: { value: '000987' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save record' }));
}

describe('R1 category workspace', () => {
  test('opens without sign-in, shows both categories and plaintext guidance', () => {
    render(<App />);
    expect(screen.getByRole('tab', { name: 'Bank accounts' })).toBeTruthy();
    expect(screen.getByRole('tab', { name: 'Loans' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Save vault file' })).toBeTruthy();
    expect(screen.getAllByText(/unencrypted/i).length).toBeGreaterThan(0);
    expect(screen.getByText('No bank accounts recorded')).toBeTruthy();
    expect(screen.queryByText('All changes downloaded')).toBeNull();
    fireEvent.click(screen.getByRole('tab', { name: 'Loans' }));
    expect(screen.getByText('No loans recorded')).toBeTruthy();
    expect(screen.queryByText(/sign in/i)).toBeNull();
  });

  test('bank add, view, edit and delete retain full leading-zero number', () => {
    render(<App />);
    addBank();
    expect(screen.getByText('001234')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Edit bank account' }));
    fireEvent.change(screen.getByLabelText('Institution name'), { target: { value: 'Updated Bank' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save record' }));
    expect(screen.getByText('Updated Bank')).toBeTruthy();
    expect(screen.getByText('001234')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Delete bank account' }));
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.getByText('Updated Bank')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Delete bank account' }));
    fireEvent.click(screen.getByRole('button', { name: 'Confirm delete' }));
    expect(screen.getByText('No bank accounts recorded')).toBeTruthy();
  });

  test('loan add, view, edit and delete retain full leading-zero loan number', () => {
    render(<App />);
    addLoan();
    expect(screen.getByText('000987')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Edit loan' }));
    fireEvent.change(screen.getByLabelText('Loan name'), { target: { value: 'Updated Loan' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save record' }));
    expect(screen.getByText('Updated Loan')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Delete loan' }));
    fireEvent.click(screen.getByRole('button', { name: 'Confirm delete' }));
    expect(screen.getByText('No loans recorded')).toBeTruthy();
  });

  test('invalid required field retains form values and shows field feedback', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Add bank account' }));
    fireEvent.change(screen.getByLabelText('Institution name'), { target: { value: '  ' } });
    fireEvent.change(screen.getByLabelText('Account number'), { target: { value: '00042' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save record' }));
    expect(screen.getByLabelText('Account number')).toHaveProperty('value', '00042');
    expect(screen.getByText(/institution name is required/i)).toBeTruthy();
  });

  test('changed form draft requires explicit discard before navigation or file export', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Add bank account' }));
    fireEvent.change(screen.getByLabelText('Institution name'), { target: { value: 'Draft Bank' } });
    fireEvent.click(screen.getByRole('tab', { name: 'Loans' }));
    expect(screen.getByText(/save this record or discard the draft/i)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Keep editing' }));
    expect(screen.getByLabelText('Institution name')).toHaveProperty('value', 'Draft Bank');
    fireEvent.click(screen.getByRole('button', { name: 'Save vault file' }));
    expect(screen.getByText(/save this record or discard the draft/i)).toBeTruthy();
    expect(URL.createObjectURL).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Discard draft' }));
    expect(screen.queryByLabelText('Institution name')).toBeNull();
  });

  test('new-vault warning offers Cancel, Save and Discard without replacing on Save', () => {
    render(<App />);
    addBank();
    fireEvent.click(screen.getByRole('button', { name: 'New vault' }));
    expect(screen.getByRole('button', { name: 'Discard changes and start new' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.getByText('Example Bank')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'New vault' }));
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Save vault file' }));
    expect(screen.getByText('Example Bank')).toBeTruthy();
    expect(screen.getByText(/download started/i)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'New vault' }));
    fireEvent.click(screen.getByRole('button', { name: 'Discard changes and start new' }));
    expect(screen.getByText('No bank accounts recorded')).toBeTruthy();
  });

  test('phone More exposes labelled actions while Save vault file remains visible', () => {
    render(<App />);
    expect(screen.getByRole('button', { name: 'Save vault file' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'More' }));
    expect(screen.getAllByRole('button', { name: 'New vault' }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole('button', { name: 'Open vault file' }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole('button', { name: 'Download PDF' }).length).toBeGreaterThan(0);
  });

  test('confirmed JSON download clears only current snapshot unsaved indicator', async () => {
    render(<App />);
    addBank();
    expect(screen.getByText('Unsaved changes')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Save vault file' }));
    expect(screen.getByText('Unsaved changes')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Yes, file appeared in Downloads' }));
    await waitFor(() => expect(screen.getByText('All changes downloaded')).toBeTruthy());
  });

  test('PDF warning precedes export and export never clears JSON unsaved state', async () => {
    render(<App />);
    addBank();
    expect(screen.getByText('Unsaved changes')).toBeTruthy();
    fireEvent.click(screen.getAllByRole('button', { name: 'Download PDF' })[0]);
    expect(pdfDownload).not.toHaveBeenCalled();
    expect(within(screen.getByRole('dialog')).getByText(/unencrypted/i)).toBeTruthy();
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Download unencrypted PDF' }));
    await waitFor(() => expect(pdfDownload).toHaveBeenCalledOnce());
    expect(screen.getByText('Unsaved changes')).toBeTruthy();
    expect(screen.getByText(/PDF download started/i)).toBeTruthy();
  });

  test('changed draft must be explicitly discarded before PDF warning or export', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Add bank account' }));
    fireEvent.change(screen.getByLabelText('Institution name'), { target: { value: 'Draft Bank' } });
    fireEvent.click(screen.getAllByRole('button', { name: 'Download PDF' })[0]);
    expect(screen.getByText(/save this record or discard the draft/i)).toBeTruthy();
    expect(pdfDownload).not.toHaveBeenCalled();
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Discard draft' }));
    expect(within(screen.getByRole('dialog')).getByText(/unencrypted/i)).toBeTruthy();
    expect(pdfDownload).not.toHaveBeenCalled();
  });

  test('PDF export failure is visible and leaves unsaved state intact', async () => {
    pdfDownload.mockRejectedValueOnce(new Error('Bank accounts → Notes: U+6F22 cannot be rendered in the PDF.'));
    render(<App />);
    addBank();
    fireEvent.click(screen.getAllByRole('button', { name: 'Download PDF' })[0]);
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Download unencrypted PDF' }));
    await waitFor(() => expect(screen.getByRole('status').textContent).toContain('Bank accounts → Notes: U+6F22'));
    expect(screen.getByText('Unsaved changes')).toBeTruthy();
  });
});
