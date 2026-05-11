import {
  LoadingContainer
} from '@drizzle/react-components';
import { DrizzleProvider } from '@drizzle/react-plugin';
import React, { Component } from "react";
import { Spinner } from 'react-bootstrap';
// reactstrap components
import {
  Button, Card, CardBody, CardHeader, CardTitle, Col, Row, Table
} from "reactstrap";
import '../../node_modules/bootstrap/dist/css/bootstrap.min.css';
import Land from "../artifacts/Land.json";
import getWeb3 from "../getWeb3";
import "../index.css";



const drizzleOptions = {
  contracts: [Land]
}


// Moved row/landOwner into component state to avoid stale module-level variables

class Dashboard extends Component {
  constructor(props) {
    super(props)

    this.state = {
      LandInstance: undefined,
      account: null,
      web3: null,
      count: 0,
      requested: false,
      rows: [],
    }
  }


  makePayment = (seller_address, amount, land_id) => async (e) => {
    try {
      const { LandInstance, account, web3 } = this.state;
      if (!LandInstance || !account || !web3) {
        alert("Web3 or contract not loaded yet. Please refresh and try again.");
        return;
      }

      const amountInEther = parseFloat((amount * 0.0000057).toFixed(10)).toString();
      alert(`Sending ${amountInEther} ETH to ${seller_address}`);

      await LandInstance.methods.payment(
        seller_address,
        land_id
      ).send({
        from: account,
        value: web3.utils.toWei(amountInEther, "ether"),
        gas: 2100000
      });

      //Reload
      window.location.reload(false);
    } catch (error) {
      console.error("Payment failed:", error);
      alert("Payment failed: " + error.message);
    }
  }

  componentDidMount = async () => {
    //For refreshing page only once
    if (!window.location.hash) {
      console.log(window.location.hash);
      window.location = window.location + '#loaded';
      window.location.reload();
    }

    try {
      //Get network provider and web3 instance
      const web3 = await getWeb3();

      const accounts = await web3.eth.getAccounts();

      const networkId = await web3.eth.net.getId();
      const deployedNetwork = Land.networks[networkId];
      const instance = new web3.eth.Contract(
        Land.abi,
        deployedNetwork && deployedNetwork.address,
      );

      this.setState({ LandInstance: instance, web3: web3, account: accounts[0] });

      const currentAddress = await web3.currentProvider.selectedAddress;
      console.log(currentAddress);
      var registered = await this.state.LandInstance.methods.isBuyer(currentAddress).call();
      console.log(registered);
      this.setState({ registered: registered });
      var count = await this.state.LandInstance.methods.getLandsCount().call();
      count = parseInt(count);
      console.log(typeof (count));
      console.log(count);



      var dict = {}
      for (var i = 1; i < count + 1; i++) {
        var address = await this.state.LandInstance.methods.getLandOwner(i).call();
        dict[i] = address;
      }

      const rows = [];
      for (i = 0; i < count; i++) {
        var paid = await this.state.LandInstance.methods.isPaid(i + 1).call();
        var price = await this.state.LandInstance.methods.getPrice(i + 1).call();
        const landIndex = i + 1;
        const ownerAddr = dict[landIndex];
        rows.push(
          <tr key={landIndex}>
            <td>{landIndex}</td>
            <td>{ownerAddr}</td>
            <td>{price}</td>
            <td>
              <Button
                onClick={this.makePayment(ownerAddr, price, landIndex)}
                disabled={paid}
                className="btn btn-success"
              >
                Make Payment
              </Button>
            </td>
          </tr>
        );
      }
      this.setState({ rows });
      console.log(rows);




    } catch (error) {
      // Catch any errors for any of the above operations.
      alert(
        `Failed to load web3, accounts, or contract. Check console for details.`,
      );
      console.error(error);
    }
  };



  render() {
    if (!this.state.web3) {
      return (
        <div>
          <div>
            <h1>
              <Spinner animation="border" variant="primary" />
            </h1>
          </div>

        </div>
      );
    }

    if (!this.state.registered) {
      return (
        <div className="content">
          <div>
            <Row>
              <Col xs="6">
                <Card className="card-chart">
                  <CardBody>
                    <h1>
                      You are not verified to view this page
                    </h1>
                  </CardBody>
                </Card>
              </Col>
            </Row>
          </div>

        </div>
      );
    }

    return (
      <>
        <div className="content">
          <DrizzleProvider options={drizzleOptions}>
            <LoadingContainer>
              <Row>
                <Col lg="12" md="12">
                  <Card>
                    <CardHeader>
                      <CardTitle tag="h4">Payment for Lands</CardTitle>

                    </CardHeader>
                    <CardBody>
                      <Table className="tablesorter" responsive color="black">
                        <thead className="text-primary">
                          <tr>
                            <th>#</th>
                            <th>Land Owner</th>
                            <th>Price in ETH</th>
                            <th>Make Payment</th>
                          </tr>
                        </thead>
                        <tbody>
                          {this.state.rows}
                        </tbody>
                      </Table>
                    </CardBody>
                  </Card>
                </Col>
              </Row>
            </LoadingContainer>
          </DrizzleProvider>
        </div>
      </>

    );
  }
}


export default Dashboard;
